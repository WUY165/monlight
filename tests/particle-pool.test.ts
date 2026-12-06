import { describe, expect, it } from "vitest";
import { ParticlePool } from "../src/engine/particle-pool";

interface TestParticle {
  id: number;
  life: number;
}

describe("ParticlePool", () => {
  it("enforces fixed capacity and returns null when full", () => {
    const pool = new ParticlePool<TestParticle>(3, () => ({ id: 0, life: 0 }));
    expect(pool.getCapacity()).toBe(3);
    expect(pool.getActiveCount()).toBe(0);

    expect(pool.acquire((p) => { p.id = 1; p.life = 10; })).not.toBeNull();
    expect(pool.acquire((p) => { p.id = 2; p.life = 20; })).not.toBeNull();
    expect(pool.acquire((p) => { p.id = 3; p.life = 30; })).not.toBeNull();
    expect(pool.acquire((p) => { p.id = 4; p.life = 40; })).toBeNull();
    expect(pool.getActiveCount()).toBe(3);
  });

  it("compacts dead particles in place and recycles slots without allocation", () => {
    const pool = new ParticlePool<TestParticle>(4, () => ({ id: 0, life: 0 }));
    pool.acquire((p) => { p.id = 1; p.life = 0; });
    pool.acquire((p) => { p.id = 2; p.life = 5; });
    pool.acquire((p) => { p.id = 3; p.life = 0; });
    pool.acquire((p) => { p.id = 4; p.life = 8; });

    pool.compact((p) => p.life > 0);
    expect(pool.getActiveCount()).toBe(2);

    const aliveIds: number[] = [];
    pool.forEachActive((p) => aliveIds.push(p.id));
    expect(aliveIds).toEqual([2, 4]);

    const reused = pool.acquire((p) => { p.id = 5; p.life = 15; });
    expect(reused).not.toBeNull();
    expect(pool.getActiveCount()).toBe(3);

    pool.clear();
    expect(pool.getActiveCount()).toBe(0);
  });
});
