// The host owns the command field and dispatches approved calls directly.
export default function describe(_ctx: unknown, args: { action: string }) {
  if (args.action !== 'describe') throw new Error('Unsupported operation');
  return { name: 'Shell command' };
}
