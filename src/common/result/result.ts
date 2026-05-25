/**
 * Result base para retornos de service objects.
 *
 * Padrão:
 *   async function call(...): Promise<Result<Foo>> {
 *     if (invalid) return Result.failure({ message: '...' });
 *     return Result.success(foo);
 *   }
 *
 * Uso:
 *   const result = await SomeService.call(...);
 *   if (result.isSuccess) {
 *     doSomething(result.data);
 *   } else {
 *     throw new BadRequestException(result.message);
 *   }
 */
export class Result<T = any> {
  readonly isSuccess: boolean;
  readonly data?: T;
  readonly message?: string;
  readonly code?: string;

  private constructor(opts: {
    isSuccess: boolean;
    data?: T;
    message?: string;
    code?: string;
  }) {
    this.isSuccess = opts.isSuccess;
    this.data = opts.data;
    this.message = opts.message;
    this.code = opts.code;
  }

  static success<T>(data?: T): Result<T> {
    return new Result<T>({ isSuccess: true, data });
  }

  static failure<T = any>(opts: { message: string; code?: string }): Result<T> {
    return new Result<T>({
      isSuccess: false,
      message: opts.message,
      code: opts.code,
    });
  }

  get isFailure(): boolean {
    return !this.isSuccess;
  }
}
