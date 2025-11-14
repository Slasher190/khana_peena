/**
 * Query Pattern Interfaces
 * Queries represent read operations (Get, List, Search)
 */

export interface IQuery {
  readonly queryType: string;
}

export interface IQueryHandler<TQuery extends IQuery, TResult = unknown> {
  execute(query: TQuery): Promise<TResult>;
}

