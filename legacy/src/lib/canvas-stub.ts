// pdf.js's legacy build references the Node-only "canvas" package on a code path
// we never take (we render in the browser). Alias it to this empty stub so the
// server bundle doesn't try to load its native binary.
export default {};
