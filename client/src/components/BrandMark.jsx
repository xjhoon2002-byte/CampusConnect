// The small four-square mark used in the campusConnect logo.
const BrandMark = ({ className = '' }) => (
  <span className={`brand-mark ${className}`.trim()} aria-hidden="true">
    <span />
    <span />
    <span />
    <span />
  </span>
);

export default BrandMark;
