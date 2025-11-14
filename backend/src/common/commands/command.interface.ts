/**
 * Command Pattern Interfaces
 * Commands represent write operations (Create, Update, Delete)
 */

export interface ICommand {
  readonly commandType: string;
  execute(): Promise<unknown>;
}

export interface ICommandHandler<TCommand extends ICommand, TResult = unknown> {
  execute(command: TCommand): Promise<TResult>;
}
