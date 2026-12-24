export function Logomark({ className }: { className: string }) {
  return <img alt="" className={className} src="/mark.png" />;
}
export function Logo({ className }: { className: string }) {
  return (
    <span className={className}>
      <span className="flex items-center gap-3 font-mono text-sm uppercase">
        <Logomark className="size-8" />
        Gideon Ibemere Jr. / Usoro
      </span>
    </span>
  );
}
