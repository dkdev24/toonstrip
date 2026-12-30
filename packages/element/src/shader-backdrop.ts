/**
 * Shader backdrops: a pack's GLSL fragment shader, rendered with WebGL into
 * an offscreen canvas that `@toonstrip/core`'s `renderPanel` then draws like
 * any raster backdrop (`Cast.backdrops` holds canvases as happily as
 * images). The shader sees `uniform vec2 R` (pixels) and `uniform float T`
 * (seconds); everything else is the pack author's.
 *
 * Failure is quiet by design: no WebGL, or a shader that does not compile,
 * and the backdrop is the entry's solid `fallback` colour — a strip should
 * never break because its scenery did.
 */
import type { ShaderBackdropSource } from "@toonstrip/core";

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const DEFAULT_SIZE = 512;
const DEFAULT_FALLBACK = "#fdfcf7";

export class ShaderBackdrop {
  /** The canvas `renderPanel` draws; repainted in place as `T` advances. */
  readonly canvas: HTMLCanvasElement;
  readonly animated: boolean;
  #gl: WebGLRenderingContext | null = null;
  #time: WebGLUniformLocation | null = null;

  constructor({ entry, source }: ShaderBackdropSource) {
    this.animated = entry.animated !== false;
    this.canvas = document.createElement("canvas");
    this.canvas.width = entry.width ?? DEFAULT_SIZE;
    this.canvas.height = entry.height ?? DEFAULT_SIZE;
    if (!this.#compile(source)) this.#paintFallback(entry.fallback ?? DEFAULT_FALLBACK);
  }

  /** True when WebGL took the shader; false means the fallback colour is showing. */
  get live(): boolean {
    return this.#gl !== null;
  }

  /** Draw the frame at `seconds`. A no-op on the fallback colour. */
  render(seconds: number): void {
    const gl = this.#gl;
    if (!gl) return;
    gl.uniform1f(this.#time, seconds);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  #compile(source: string): boolean {
    const gl = this.canvas.getContext("webgl", { preserveDrawingBuffer: true });
    if (!gl) return false;
    const shader = (type: number, text: string): WebGLShader | null => {
      const compiled = gl.createShader(type);
      if (!compiled) return null;
      gl.shaderSource(compiled, text);
      gl.compileShader(compiled);
      if (gl.getShaderParameter(compiled, gl.COMPILE_STATUS)) return compiled;
      console.warn("comic-strip: backdrop shader failed to compile:", gl.getShaderInfoLog(compiled));
      return null;
    };
    const vertex = shader(gl.VERTEX_SHADER, VERTEX);
    const fragment = shader(gl.FRAGMENT_SHADER, source);
    if (!vertex || !fragment) return false;
    const program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("comic-strip: backdrop shader failed to link:", gl.getProgramInfoLog(program));
      return false;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(gl.getUniformLocation(program, "R"), this.canvas.width, this.canvas.height);
    this.#time = gl.getUniformLocation(program, "T");
    this.#gl = gl;
    this.render(0);
    return true;
  }

  #paintFallback(colour: string): void {
    // The canvas may already hold a WebGL context (compile failed after
    // `getContext("webgl")` succeeded), and a canvas keeps its first context
    // mode — so the fallback goes on a fresh canvas swapped into place.
    const canvas = document.createElement("canvas");
    canvas.width = this.canvas.width;
    canvas.height = this.canvas.height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = colour;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    (this as { canvas: HTMLCanvasElement }).canvas = canvas;
  }
}
