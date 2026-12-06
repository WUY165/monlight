export class ParticlePool<T> {
  private readonly items: T[];
  private readonly capacity: number;
  private activeCount = 0;

  constructor(capacity: number, factory: () => T) {
    const safeCapacity = Math.max(0, Math.floor(capacity));
    this.capacity = safeCapacity;
    this.items = Array.from({ length: safeCapacity }, () => factory());
  }

  public acquire(initializer: (item: T) => void): T | null {
    if (this.activeCount >= this.capacity) {
      return null;
    }
    const item = this.items[this.activeCount];
    if (item === undefined) {
      return null;
    }
    initializer(item);
    this.activeCount += 1;
    return item;
  }

  public forEachActive(callback: (item: T, index: number) => void): void {
    for (let i = 0; i < this.activeCount; i += 1) {
      const item = this.items[i];
      if (item !== undefined) {
        callback(item, i);
      }
    }
  }

  public compact(isAlive: (item: T) => boolean): void {
    let writeIdx = 0;
    for (let readIdx = 0; readIdx < this.activeCount; readIdx += 1) {
      const current = this.items[readIdx];
      if (current !== undefined && isAlive(current)) {
        if (writeIdx !== readIdx) {
          const displaced = this.items[writeIdx] as T;
          this.items[writeIdx] = current;
          this.items[readIdx] = displaced;
        }
        writeIdx += 1;
      }
    }
    this.activeCount = writeIdx;
  }

  public clear(): void {
    this.activeCount = 0;
  }

  public getActiveCount(): number {
    return this.activeCount;
  }

  public getCapacity(): number {
    return this.capacity;
  }
}
