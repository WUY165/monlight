fn main() {
    let out_dir = std::path::PathBuf::from(std::env::var("OUT_DIR").expect("OUT_DIR"));
    let src_icon = std::path::PathBuf::from("icons/icon.ico");
    let dst_icon = out_dir.join("monlight-icon.ico");
    if src_icon.exists() {
        let _ = std::fs::copy(&src_icon, &dst_icon);
    }
    let attrs = tauri_build::Attributes::new().windows_attributes(
        tauri_build::WindowsAttributes::new().window_icon_path(dst_icon),
    );
    tauri_build::try_build(attrs).expect("failed to run tauri-build");

    // tauri-winres writes a raw COFF object to `libresource.a` and passes it only to `--bins`.
    // Convert `libresource.a` into a true `ar` archive with an anchor symbol so GNU ld pulls
    // `resource.o` exactly once for both `--lib` test binaries and `--bins` executables.
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        let gnu_res = out_dir.join("libresource.a");
        let obj_res = out_dir.join("monlight_resource.o");
        if gnu_res.exists() && std::fs::copy(&gnu_res, &obj_res).is_ok() {
            let added = std::process::Command::new("objcopy")
                .args(["--add-symbol", "__monlight_rsrc_anchor=.rsrc:0,global"])
                .arg(&obj_res)
                .status()
                .is_ok_and(|s| s.success());
            if added {
                let _ = std::fs::remove_file(&gnu_res);
                let archived = std::process::Command::new("ar")
                    .arg("crs")
                    .arg(&gnu_res)
                    .arg(&obj_res)
                    .status()
                    .is_ok_and(|s| s.success());
                if archived {
                    println!("cargo:rustc-link-arg=-Wl,-u,__monlight_rsrc_anchor");
                    println!("cargo:rustc-link-arg={}", gnu_res.display());
                }
            }
        }
    }
}
