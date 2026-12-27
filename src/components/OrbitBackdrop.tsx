// Thin white orbit rings with one small pink planet circling the middle ring.
export function OrbitBackdrop() {
  return (
    <div className="orbits" aria-hidden="true">
      <div className="orbit orbit--outer" />
      <div className="orbit orbit--middle">
        <div className="planet-track">
          <span className="planet" />
        </div>
      </div>
      <div className="orbit orbit--inner" />
    </div>
  );
}
