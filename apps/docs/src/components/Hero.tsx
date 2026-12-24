import Link from "next/link";
export function Hero() {
  return (
    <div className="mast">
      <div>
        <div>
          <span className="eyebrow">
            Design engineering &nbsp; / &nbsp; 0.0.4
          </span>
          <div className="word" lang="ig">
            Usoro
          </div>
          <p>
            Connect what designers specify in Figma to the components your team
            actually ships.
          </p>
          <div className="links">
            <Link href="/docs/adapt">Bring your system →</Link>
            <Link href="/docs/setup">Start fresh</Link>
          </div>
        </div>
        <figure aria-label="Primary in Figma maps to the brand appearance in an existing React library.">
          <div className="proof">
            <span>01 &nbsp; Figma</span>
            <b>Variant = Primary</b>
          </div>
          <div className="sample">
            <i />
            Save changes
            <i />
          </div>
          <div className="proof lower">
            <span>02 &nbsp; Existing API</span>
            <b>appearance="brand"</b>
          </div>
        </figure>
      </div>
    </div>
  );
}
