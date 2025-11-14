export interface ICommand {
  execute(): Promise<unknown>;
}

export interface ICommandHandler<TCommand extends ICommand, TResult = unknown> {
  execute(command: TCommand): Promise<TResult>;
}

