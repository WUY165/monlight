<div align="center">

# ✨ Monlight Studio（幻光工坊）

**Windows 轻量级 3D 光学钻石星沙与珠宝切面全局鼠标特效工坊**  
**192 款纯数学手绘星沙光效 · 压缩包仅 `~1.6 MB` · 丝滑 `120fps` · 办公零打扰、桌面超惊艳**

[![免安装在线试玩](https://img.shields.io/badge/%E2%9C%A8_%E5%85%8D%E5%AE%89%E8%A3%85%E7%BD%91%E9%A1%B5%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-Live_Demo-06b6d4?style=for-the-badge)](https://wuy165.github.io/monlight/)
[![下载便携版](https://img.shields.io/badge/%F0%9F%93%A6_%E4%B8%8B%E8%BD%BD_Windows_%E4%BE%BF%E6%90%BA%E7%89%88-~1.6_MB-8b5cf6?style=for-the-badge)](https://github.com/WUY165/monlight/releases/latest)
[![English README](https://img.shields.io/badge/%F0%9F%8C%90_English-README-f59e0b?style=for-the-badge)](./README.md)

![Platform](https://img.shields.io/badge/Windows-10%20%7C%2011%20(x64)-0078D6?style=flat-square&logo=windows)
![Tech](https://img.shields.io/badge/Tauri_2-Rust_%2B_Canvas_2D-dea584?style=flat-square&logo=rust)
![FPS](https://img.shields.io/badge/High_DPI-120_FPS_%E9%9B%B6_ShadowBlur-10b981?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-38bdf8?style=flat-square)

> 🌐 **无需下载 `.exe`！浏览器点开即玩 👉 [✨ 在线试玩全部 192 款星沙特效与工坊界面](https://wuy165.github.io/monlight/)**（手机 / Mac / 办公电脑均可直接体验）

<a href="https://wuy165.github.io/monlight/">
  <img src="./.github/assets/hero-showcase.webp" width="100%" alt="Monlight 首屏 4 幕实录：3D 钻石星沙圣诞树 → 驯鹿雪橇优雅转身 → 卡冈图雅黑洞吸积盘 → 桌面萌宠追鼠标" />
</a>

</div>

---

## ✨ 核心亮点

- **192 款纯代码精绘高审美图鉴（零外部大图/音频膨胀，便携包仅 `~1.6 MB`）**
  - **165 项常驻幻光图鉴**：28 款珠宝切面静影指针、30 款 3D 星沙皇冠灵动伴侣、40 款拟态桌面萌宠、23 款零折角丝缎流光尾羽、16 款 8 芒光学打击爆裂、18 款桌面物理奇境（含卡冈图雅 3D 相对论吸积盘、超新星流沙星涡、16 节柔性长纱灵鲤，以及带三环逆转 3D 浑天星盘的 17 套星座/四象连线）。
  - **27 项「06 季限星树」3D 钻石星沙限定**：电影级 `0.55–1.20px` 极细透视星沙圣诞树、真 3D 柔性脊椎优雅转身驯鹿雪橇巡航、摇晃暴风雪水晶球、空中手绘星轨风铃、全息拆礼盒、6 款圣诞萌宠与合成八音盒铃声。
  - **10 套精选一键灵感套餐** + 自定义个人套餐保存；图鉴支持**即点即用（满 10 槽自动轮替）**与折叠式微调面板。
- **🛡️ 智能办公专注护盾 & 日常零烦扰设计**
  - **智能办公专注护盾（默认开启）**：自动识别鼠标处于「浏览器/办公软件窗口」还是「桌面壁纸」——在网页与软件内自动静音、隐藏滚轮粒子并柔化点击爆裂尺寸（不挡字、不吵闹）；回到桌面壁纸瞬间满血绽放。
  - **工坊自身静默隔离 & 拖拽选字防误触**：在工坊面板内操作自动避让；左键按下拖拽 `> 12px`（选字/拖滚动条）自动取消蓄力爆炸。
  - **三端全局一键静音（`🔊 / 🔇`）+ 全屏游戏自动暂停**：支持传统 D3D 独占全屏与现代无边框全屏游戏自动静默暂停。
- **⚡ 高 DPI `120fps` 极致性能与三级休眠**
  - **Tauri 2 (Rust + Win32)** 全屏透明点击穿透覆盖层，`PerMonitorV2` 适配 `100%`–`250%` 高分屏 `1:1` 精准跟手，并提供可选 **`0ms` Win32 硬件原生真指针**。
  - **严守热路径性能红线**：全程 **0 `shadowBlur`、0 逐帧 `filter`**，采用预烘焙光学光晕贴图 + 零 GC 复用 `Float32Array` 丝缎缓冲 + `35ms` 窗口命中缓存。
  - **三级智能休眠**：静止 `3s` 降频至 `12fps` 轻呼吸、`30s` 进入 **`0fps` 深度零占用休眠**。

---

## 🚀 快速开始

### 1. 免安装浏览器直接试玩
👉 直接打开 **[https://wuy165.github.io/monlight/](https://wuy165.github.io/monlight/)** 即可在线体验，支持数字键 `1`–`9`/`0` 切换套餐，或点击右上角按钮呼出完整 **Monlight Studio** 工坊。

### 2. 运行 Windows 便携版（`~1.6 MB`）
从 **[Releases](https://github.com/WUY165/monlight/releases/latest)** 下载并解压 `Monlight_v1.0.1_Portable_x64.zip`（确保 `Monlight_v1.0.1.exe` 与 `WebView2Loader.dll` 在同一文件夹内），双击 `Monlight_v1.0.1.exe` 即可弹出工坊使用。所有配置隔离保存在同级 `./data/` 目录，不污染系统盘。

### 3. 从源码编译
```bash
pnpm install
pnpm build
cd src-tauri
cargo test
cargo build --release --features custom-protocol
```

---

## ⌨️ 快捷键与托盘控制

- **`Ctrl + Alt + M`**（可自定义）：全局一键暂停 / 恢复特效。
- **连按两次 `Esc`**（工坊内）：紧急恢复系统白箭头或退出隐身/弹珠奇境。
- **系统托盘控制**：左键单击托盘图标直接唤起工坊窗口；右键菜单可一键切换精选套餐、暂停特效、开关**办公专注护盾**、**全局静音**、隐藏系统白箭头、开机自启与中英双语。

---

## 🔒 安全透明说明与常见问题（FAQ）

- **为什么首次运行会弹出 Windows SmartScreen 蓝框提示？**
  - 作为个人免费开源项目，便携程序未购买商业 EV 代码签名证书，且使用了 Win32 全局鼠标坐标监听（`WH_MOUSE_LL`）。首次运行请点击 **「更多信息」→「仍要运行」**。Monlight **不含任何键盘钩子、零联网请求、零后台遥测**，100% 离线运行且全部源码公开可审计。
- **任务管理器强杀进程后，系统白箭头未自动恢复怎么办？**
  - 正常退出或程序异常时均会自动还原系统光标；若通过任务管理器强行结束进程（`TerminateProcess`），只需**重新打开一次 Monlight 再点托盘退出**，或打开 `Windows 设置 → 蓝牙和其他设备 → 鼠标 → 其他鼠标设置 → 指针 → 使用默认值 → 确定` 即可 1 秒恢复。
- **运行环境与多屏说明**
  - 支持 **Windows 10 / 11 (x64)**（Win11 已内置 WebView2；极少数精简版 Win10 需安装微软官方 Edge WebView2 常青版运行时）。针对单屏（`100%`–`250%` 高 DPI）及同缩放比例多显示器精准校准。

---

## 📄 开源协议

基于 [MIT License](./LICENSE) 开源发布。
