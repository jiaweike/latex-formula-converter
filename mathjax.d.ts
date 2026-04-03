declare module "mathjax" {
  const MathJax: {
    init(config?: unknown): Promise<typeof MathJax>;
    startup: {
      adaptor: {
        firstChild(node: unknown): unknown;
        serializeXML(node: unknown): string;
      };
    };
    tex2svgPromise(latex: string, options?: { display?: boolean }): Promise<unknown>;
    tex2mmlPromise(latex: string, options?: { display?: boolean }): Promise<string>;
    mathml2svgPromise(mathml: string, options?: { display?: boolean }): Promise<unknown>;
  };
  export default MathJax;
}
