// Lightweight in-memory browser global mock for Node unit tests (zero external dependencies)

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

export const dispatchedEvents: Array<{ type: string; detail?: unknown }> = [];

class MockEventTarget {
  private listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();

  addEventListener(type: string, listener: EventListenerOrEventListenerObject | null): void {
    if (!listener) return;
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type)!.add(listener);
  }

  removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null): void {
    if (!listener) return;
    this.listeners.get(type)?.delete(listener);
  }

  dispatchEvent(event: Event): boolean {
    const detail = (event as CustomEvent).detail;
    dispatchedEvents.push({ type: event.type, detail });
    const set = this.listeners.get(event.type);
    if (set) {
      for (const listener of set) {
        if (typeof listener === 'function') {
          listener(event);
        } else {
          listener.handleEvent(event);
        }
      }
    }
    return true;
  }
}

const memoryStorage = new MemoryStorage();
const mockWindow = new MockEventTarget();

export function installMockBrowser(): void {
  const g = globalThis as Record<string, unknown>;
  g.localStorage = memoryStorage;
  g.window = Object.assign(mockWindow, {
    localStorage: memoryStorage,
    dispatchEvent: mockWindow.dispatchEvent.bind(mockWindow),
    addEventListener: mockWindow.addEventListener.bind(mockWindow),
    removeEventListener: mockWindow.removeEventListener.bind(mockWindow),
  });

  if (typeof globalThis.CustomEvent === 'undefined') {
    g.CustomEvent = class MockCustomEvent<T = unknown> extends Event {
      detail: T;
      constructor(type: string, init?: CustomEventInit<T>) {
        super(type, init);
        this.detail = init?.detail as T;
      }
    };
  }
}

export function resetMockBrowser(): void {
  installMockBrowser();
  memoryStorage.clear();
  dispatchedEvents.length = 0;
}
