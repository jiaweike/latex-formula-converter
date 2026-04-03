import path from "node:path";

type MathJaxModule = {
  init(config?: unknown): Promise<MathJaxModule>;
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

let initPromise: Promise<MathJaxModule> | null = null;
const mathJaxRoot = path.join(process.cwd(), "node_modules/mathjax").replaceAll("\\", "/");

async function loadMathJax() {
  const imported = await import("mathjax");
  return ("default" in imported ? imported.default : imported) as MathJaxModule;
}

async function getMathJax() {
  if (!initPromise) {
    initPromise = loadMathJax().then((mathJax) =>
      mathJax.init({
        loader: {
          paths: {
            mathjax: mathJaxRoot,
          },
          load: ["input/tex", "input/mml", "output/svg"],
        },
      }),
    );
  }

  return initPromise;
}

function serializeSvg(container: unknown, mathJax: MathJaxModule) {
  const adaptor = mathJax.startup.adaptor;
  const svg = adaptor.firstChild(container);
  return adaptor.serializeXML(svg);
}

export async function renderLatexToSvg(latex: string) {
  const mathJax = await getMathJax();
  const node = await mathJax.tex2svgPromise(latex, { display: true });
  return serializeSvg(node, mathJax);
}

export async function renderLatexToMathML(latex: string) {
  const mathJax = await getMathJax();
  return String(await mathJax.tex2mmlPromise(latex, { display: true }));
}

export async function renderMathMLToSvg(mathml: string) {
  const mathJax = await getMathJax();
  const node = await mathJax.mathml2svgPromise(mathml, { display: true });
  return serializeSvg(node, mathJax);
}
