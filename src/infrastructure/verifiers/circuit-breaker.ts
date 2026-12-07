/** Circuit breaker states for upstream statutory API verifiers. */
type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

/** Lightweight circuit breaker guarding external statutory HTTP verifiers against cascading failures. */
export class VerifierCircuitBreaker {
  private failures = 0;
  private openedAtMs = 0;
  private state: CircuitState = "CLOSED";

  public constructor(
    private readonly failureThreshold = 3,
    private readonly cooldownMs = 30_000,
    private readonly nowFn: () => number = () => Date.now(),
  ) {}

  /** Returns the current circuit state after evaluating any elapsed cooldown window. */
  public getState(): CircuitState {
    if (this.state === "OPEN" && this.nowFn() - this.openedAtMs >= this.cooldownMs) {
      this.state = "HALF_OPEN";
    }
    return this.state;
  }

  /** Executes an upstream verifier call or short-circuits immediately when OPEN. */
  public async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.getState() === "OPEN") {
      throw new Error("Verifier circuit breaker is OPEN.");
    }
    try {
      const result = await operation();
      this.failures = 0;
      this.state = "CLOSED";
      return result;
    } catch (error) {
      this.failures += 1;
      if (this.failures >= this.failureThreshold) {
        this.state = "OPEN";
        this.openedAtMs = this.nowFn();
      }
      throw error;
    }
  }
}
