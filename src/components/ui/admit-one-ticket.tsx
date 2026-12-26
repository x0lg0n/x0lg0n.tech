"use client";

/**
 * Admit-one ticket card — a dithered, shader-textured ticket with a
 * perforation stub, vertical watermark and optional pointer tilt.
 *
 * The WebGL runtime below is adapted from Paper Shaders (the bundled
 * source shipped with this component; the package is not on npm under
 * a usable name), ported to TypeScript. Everything is self-contained:
 * no dependencies beyond React.
 */

import {
  memo,
  useCallback,
  useEffect,
  useSyncExternalStore,
  useMemo,
  useRef,
  useState,
} from "react";

type UniformValue =
  | number
  | boolean
  | number[]
  | number[][]
  | HTMLImageElement;

declare global {
  interface HTMLElement {
    paperShaderMount?: ShaderMount;
  }
}

/** `window.visualViewport` without relying on the global identifier. */
const viewport = (): VisualViewport | null =>
  typeof window !== "undefined" ? (window.visualViewport ?? null) : null;

const vertexShaderSource = `#version 300 es
precision mediump float;

layout(location = 0) in vec4 a_position;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_imageAspectRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

out vec2 v_objectUV;
out vec2 v_objectBoxSize;
out vec2 v_responsiveUV;
out vec2 v_responsiveBoxGivenSize;
out vec2 v_patternUV;
out vec2 v_patternBoxSize;
out vec2 v_imageUV;

vec3 getBoxSize(float boxRatio, vec2 givenBoxSize) {
  vec2 box = vec2(0.);
  // fit = none
  box.x = boxRatio * min(givenBoxSize.x / boxRatio, givenBoxSize.y);
  float noFitBoxWidth = box.x;
  if (u_fit == 1.) { // fit = contain
    box.x = boxRatio * min(u_resolution.x / boxRatio, u_resolution.y);
  } else if (u_fit == 2.) { // fit = cover
    box.x = boxRatio * max(u_resolution.x / boxRatio, u_resolution.y);
  }
  box.y = box.x / boxRatio;
  return vec3(box, noFitBoxWidth);
}

void main() {
  gl_Position = a_position;

  vec2 uv = gl_Position.xy * .5;
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * 3.14159265358979323846 / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);


  // ===================================================

  float fixedRatio = 1.;
  vec2 fixedRatioBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  v_objectBoxSize = getBoxSize(fixedRatio, fixedRatioBoxGivenSize).xy;
  vec2 objectWorldScale = u_resolution.xy / v_objectBoxSize;

  v_objectUV = uv;
  v_objectUV *= objectWorldScale;
  v_objectUV += boxOrigin * (objectWorldScale - 1.);
  v_objectUV += graphicOffset;
  v_objectUV /= u_scale;
  v_objectUV = graphicRotation * v_objectUV;

  // ===================================================

  v_responsiveBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  float responsiveRatio = v_responsiveBoxGivenSize.x / v_responsiveBoxGivenSize.y;
  vec2 responsiveBoxSize = getBoxSize(responsiveRatio, v_responsiveBoxGivenSize).xy;
  vec2 responsiveBoxScale = u_resolution.xy / responsiveBoxSize;

  v_responsiveUV = uv;
  v_responsiveUV *= responsiveBoxScale;
  v_responsiveUV += boxOrigin * (responsiveBoxScale - 1.);
  v_responsiveUV += graphicOffset;
  v_responsiveUV /= u_scale;
  v_responsiveUV.x *= responsiveRatio;
  v_responsiveUV = graphicRotation * v_responsiveUV;
  v_responsiveUV.x /= responsiveRatio;

  // ===================================================

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 patternBoxGivenSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );
  patternBoxRatio = patternBoxGivenSize.x / patternBoxGivenSize.y;

  vec3 boxSizeData = getBoxSize(patternBoxRatio, patternBoxGivenSize);
  v_patternBoxSize = boxSizeData.xy;
  float patternBoxNoFitBoxWidth = boxSizeData.z;
  vec2 patternBoxScale = u_resolution.xy / v_patternBoxSize;

  v_patternUV = uv;
  v_patternUV += graphicOffset / patternBoxScale;
  v_patternUV += boxOrigin;
  v_patternUV -= boxOrigin / patternBoxScale;
  v_patternUV *= u_resolution.xy;
  v_patternUV /= u_pixelRatio;
  if (u_fit > 0.) {
    v_patternUV *= (patternBoxNoFitBoxWidth / v_patternBoxSize.x);
  }
  v_patternUV /= u_scale;
  v_patternUV = graphicRotation * v_patternUV;
  v_patternUV += boxOrigin / patternBoxScale;
  v_patternUV -= boxOrigin;
  // x100 is a default multiplier between vertex and fragmant shaders
  // we use it to avoid UV presision issues
  v_patternUV *= .01;

  // ===================================================

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  v_imageUV = uv;
  v_imageUV *= imageBoxScale;
  v_imageUV += boxOrigin * (imageBoxScale - 1.);
  v_imageUV += graphicOffset;
  v_imageUV /= u_scale;
  v_imageUV.x *= u_imageAspectRatio;
  v_imageUV = graphicRotation * v_imageUV;
  v_imageUV.x /= u_imageAspectRatio;

  v_imageUV += .5;
  v_imageUV.y = 1. - v_imageUV.y;
}`;

const DEFAULT_MAX_PIXEL_COUNT = 1920 * 1080 * 4;

class ShaderMount {
  parentElement!: HTMLElement;
  canvasElement!: HTMLCanvasElement;
  gl!: WebGL2RenderingContext;
  program: WebGLProgram | null = null;
  uniformLocations: Record<string, WebGLUniformLocation | null> = {};
  /** The fragment shader that we are using */
  fragmentShader: string;
  /** Stores the RAF for the render loop */
  rafId: number | null = null;
  /** Time of the last rendered frame */
  lastRenderTime = 0;
  /** Total animation time passed to the shader as u_time */
  currentFrame = 0;
  /** Animation speed; 0 stops the rAF loop entirely */
  speed = 0;
  /** Speed accounting for document visibility (paused when hidden) */
  currentSpeed = 0;
  /** Uniforms provided by the caller for this shader */
  providedUniforms: Record<string, UniformValue>;
  /** Uniform names that should get mipmaps */
  mipmaps: string[] = [];
  /** Sanity check so frames don't run after dispose */
  hasBeenDisposed = false;
  /** Whether the canvas resolution changed since the last render */
  resolutionChanged = true;
  /** Textures provided by the caller */
  textures = new Map<string, WebGLTexture>();
  minPixelRatio: number;
  maxPixelCount: number;
  isSafari = isSafari();
  uniformCache: Record<string, unknown> = {};
  textureUnitMap = new Map<string, number>();

  constructor(
    parentElement: HTMLElement,
    fragmentShader: string,
    uniforms: Record<string, UniformValue>,
    webGlContextAttributes?: WebGLContextAttributes,
    speed = 0,
    frame = 0,
    minPixelRatio = 2,
    maxPixelCount = DEFAULT_MAX_PIXEL_COUNT,
    mipmaps: string[] = [],
  ) {
    if (!(parentElement instanceof HTMLElement)) {
      throw new Error("Paper Shaders: parent element must be an HTMLElement");
    }
    this.parentElement = parentElement;
    if (!document.querySelector("style[data-paper-shader]")) {
      const styleElement = document.createElement("style");
      styleElement.innerHTML = defaultStyle;
      styleElement.setAttribute("data-paper-shader", "");
      document.head.prepend(styleElement);
    }
    const canvasElement = document.createElement("canvas");
    this.canvasElement = canvasElement;
    this.parentElement.prepend(canvasElement);
    this.fragmentShader = fragmentShader;
    this.providedUniforms = uniforms;
    this.mipmaps = mipmaps;
    this.currentFrame = frame;
    this.minPixelRatio = minPixelRatio;
    this.maxPixelCount = maxPixelCount;
    const gl = canvasElement.getContext("webgl2", webGlContextAttributes);
    if (!gl) {
      throw new Error("Paper Shaders: WebGL is not supported in this browser");
    }
    this.gl = gl;
    this.initProgram();
    this.setupPositionAttribute();
    this.setupUniforms();
    this.setUniformValues(this.providedUniforms);
    this.setupResizeObserver();
    viewport()?.addEventListener("resize", this.handleVisualViewportChange);
    this.setSpeed(speed);
    this.parentElement.setAttribute("data-paper-shader", "");
    this.parentElement.paperShaderMount = this;
    document.addEventListener(
      "visibilitychange",
      this.handleDocumentVisibilityChange,
    );
  }

  initProgram = () => {
    const program = createProgram(
      this.gl,
      vertexShaderSource,
      this.fragmentShader,
    );
    if (!program) return;
    this.program = program;
  };

  setupPositionAttribute = () => {
    const positionAttributeLocation = this.gl.getAttribLocation(
      this.program!,
      "a_position",
    );
    const positionBuffer = this.gl.createBuffer();
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, positionBuffer);
    const positions = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
    this.gl.bufferData(
      this.gl.ARRAY_BUFFER,
      new Float32Array(positions),
      this.gl.STATIC_DRAW,
    );
    this.gl.enableVertexAttribArray(positionAttributeLocation);
    this.gl.vertexAttribPointer(
      positionAttributeLocation,
      2,
      this.gl.FLOAT,
      false,
      0,
      0,
    );
  };

  setupUniforms = () => {
    const uniformLocations: Record<string, WebGLUniformLocation | null> = {
      u_time: this.gl.getUniformLocation(this.program!, "u_time"),
      u_pixelRatio: this.gl.getUniformLocation(this.program!, "u_pixelRatio"),
      u_resolution: this.gl.getUniformLocation(this.program!, "u_resolution"),
    };
    Object.entries(this.providedUniforms).forEach(([key, value]) => {
      uniformLocations[key] = this.gl.getUniformLocation(this.program!, key);
      if (value instanceof HTMLImageElement) {
        const aspectRatioUniformName = `${key}AspectRatio`;
        uniformLocations[aspectRatioUniformName] = this.gl.getUniformLocation(
          this.program!,
          aspectRatioUniformName,
        );
      }
    });
    this.uniformLocations = uniformLocations;
  };

  /** Scale used to render at 2x on 1x screens for antialiasing */
  renderScale = 1;
  parentWidth = 0;
  parentHeight = 0;
  parentDevicePixelWidth = 0;
  parentDevicePixelHeight = 0;
  devicePixelsSupported = false;
  resizeObserver: ResizeObserver | null = null;

  setupResizeObserver = () => {
    this.resizeObserver = new ResizeObserver(([entry]) => {
      if (entry?.borderBoxSize[0]) {
        const physicalPixelSize = entry.devicePixelContentBoxSize?.[0];
        if (physicalPixelSize !== void 0) {
          this.devicePixelsSupported = true;
          this.parentDevicePixelWidth = physicalPixelSize.inlineSize;
          this.parentDevicePixelHeight = physicalPixelSize.blockSize;
        }
        this.parentWidth = entry.borderBoxSize[0].inlineSize;
        this.parentHeight = entry.borderBoxSize[0].blockSize;
      }
      this.handleResize();
    });
    this.resizeObserver.observe(this.parentElement);
  };

  // Visual viewport resize handler, mainly used to react to browser zoom
  // changes. ResizeObserver alone does not react to pinch zoom, so we
  // restart the observer to guarantee a fresh callback.
  handleVisualViewportChange = () => {
    this.resizeObserver?.disconnect();
    this.setupResizeObserver();
  };

  /** Resize handler: match the canvas to the container within limits */
  handleResize = () => {
    let targetPixelWidth = 0;
    let targetPixelHeight = 0;
    const dpr = Math.max(1, window.devicePixelRatio);
    const pinchZoom = viewport()?.scale ?? 1;
    if (this.devicePixelsSupported) {
      const scaleToMeetMinPixelRatio = Math.max(1, this.minPixelRatio / dpr);
      targetPixelWidth =
        this.parentDevicePixelWidth * scaleToMeetMinPixelRatio * pinchZoom;
      targetPixelHeight =
        this.parentDevicePixelHeight * scaleToMeetMinPixelRatio * pinchZoom;
    } else {
      let targetRenderScale = Math.max(dpr, this.minPixelRatio) * pinchZoom;
      if (this.isSafari) {
        const zoomLevel = bestGuessBrowserZoom();
        targetRenderScale *= Math.max(1, zoomLevel);
      }
      targetPixelWidth = Math.round(this.parentWidth) * targetRenderScale;
      targetPixelHeight = Math.round(this.parentHeight) * targetRenderScale;
    }
    const maxPixelCountHeadroom =
      Math.sqrt(this.maxPixelCount) /
      Math.sqrt(targetPixelWidth * targetPixelHeight);
    const scaleToMeetMaxPixelCount = Math.min(1, maxPixelCountHeadroom);
    const newWidth = Math.round(targetPixelWidth * scaleToMeetMaxPixelCount);
    const newHeight = Math.round(targetPixelHeight * scaleToMeetMaxPixelCount);
    const newRenderScale = newWidth / Math.round(this.parentWidth);
    if (
      this.canvasElement.width !== newWidth ||
      this.canvasElement.height !== newHeight ||
      this.renderScale !== newRenderScale
    ) {
      this.renderScale = newRenderScale;
      this.canvasElement.width = newWidth;
      this.canvasElement.height = newHeight;
      this.resolutionChanged = true;
      this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
      this.render(performance.now());
    }
  };

  render = (currentTime: number) => {
    if (this.hasBeenDisposed) return;
    if (this.program === null) {
      console.warn("Tried to render before program or gl was initialized");
      return;
    }
    const dt = currentTime - this.lastRenderTime;
    this.lastRenderTime = currentTime;
    if (this.currentSpeed !== 0) {
      this.currentFrame += dt * this.currentSpeed;
    }
    this.gl.clear(this.gl.COLOR_BUFFER_BIT);
    this.gl.useProgram(this.program);
    this.gl.uniform1f(this.uniformLocations.u_time, this.currentFrame * 1e-3);
    if (this.resolutionChanged) {
      this.gl.uniform2f(
        this.uniformLocations.u_resolution,
        this.gl.canvas.width,
        this.gl.canvas.height,
      );
      this.gl.uniform1f(
        this.uniformLocations.u_pixelRatio,
        this.renderScale,
      );
      this.resolutionChanged = false;
    }
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 6);
    if (this.currentSpeed !== 0) {
      this.requestRender();
    } else {
      this.rafId = null;
    }
  };

  requestRender = () => {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = requestAnimationFrame(this.render);
  };

  /** Creates a texture from an image and sets it into a uniform value */
  setTextureUniform = (uniformName: string, image: HTMLImageElement) => {
    if (!image.complete || image.naturalWidth === 0) {
      throw new Error(
        `Paper Shaders: image for uniform ${uniformName} must be fully loaded`,
      );
    }
    const existingTexture = this.textures.get(uniformName);
    if (existingTexture) {
      this.gl.deleteTexture(existingTexture);
    }
    if (!this.textureUnitMap.has(uniformName)) {
      this.textureUnitMap.set(uniformName, this.textureUnitMap.size);
    }
    const textureUnit = this.textureUnitMap.get(uniformName)!;
    this.gl.activeTexture(this.gl.TEXTURE0 + textureUnit);
    const texture = this.gl.createTexture();
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
    this.gl.texParameteri(
      this.gl.TEXTURE_2D,
      this.gl.TEXTURE_WRAP_S,
      this.gl.CLAMP_TO_EDGE,
    );
    this.gl.texParameteri(
      this.gl.TEXTURE_2D,
      this.gl.TEXTURE_WRAP_T,
      this.gl.CLAMP_TO_EDGE,
    );
    this.gl.texParameteri(
      this.gl.TEXTURE_2D,
      this.gl.TEXTURE_MIN_FILTER,
      this.gl.LINEAR,
    );
    this.gl.texParameteri(
      this.gl.TEXTURE_2D,
      this.gl.TEXTURE_MAG_FILTER,
      this.gl.LINEAR,
    );
    this.gl.texImage2D(
      this.gl.TEXTURE_2D,
      0,
      this.gl.RGBA,
      this.gl.RGBA,
      this.gl.UNSIGNED_BYTE,
      image,
    );
    if (this.mipmaps.includes(uniformName)) {
      this.gl.generateMipmap(this.gl.TEXTURE_2D);
      this.gl.texParameteri(
        this.gl.TEXTURE_2D,
        this.gl.TEXTURE_MIN_FILTER,
        this.gl.LINEAR_MIPMAP_LINEAR,
      );
    }
    const error = this.gl.getError();
    if (error !== this.gl.NO_ERROR || texture === null) {
      console.error("Paper Shaders: WebGL error when uploading texture:", error);
      return;
    }
    this.textures.set(uniformName, texture);
    const location = this.uniformLocations[uniformName];
    if (location) {
      this.gl.uniform1i(location, textureUnit);
      const aspectRatioUniformName = `${uniformName}AspectRatio`;
      const aspectRatioLocation =
        this.uniformLocations[aspectRatioUniformName];
      if (aspectRatioLocation) {
        const aspectRatio = image.naturalWidth / image.naturalHeight;
        this.gl.uniform1f(aspectRatioLocation, aspectRatio);
      }
    }
  };

  /** Recursive equality test for all the uniforms */
  areUniformValuesEqual = (a: unknown, b: unknown): boolean => {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
      return a.every((val, i) => this.areUniformValuesEqual(val, b[i]));
    }
    return false;
  };

  /** Sets the provided uniform values; may be a partial changed set */
  setUniformValues = (updatedUniforms: Record<string, UniformValue>) => {
    this.gl.useProgram(this.program!);
    Object.entries(updatedUniforms).forEach(([key, value]) => {
      let cacheValue: unknown = value;
      if (value instanceof HTMLImageElement) {
        cacheValue = `${value.src.slice(0, 200)}|${value.naturalWidth}x${value.naturalHeight}`;
      }
      if (this.areUniformValuesEqual(this.uniformCache[key], cacheValue)) return;
      this.uniformCache[key] = cacheValue;
      const location = this.uniformLocations[key];
      if (!location) {
        console.warn(`Uniform location for ${key} not found`);
        return;
      }
      if (value instanceof HTMLImageElement) {
        this.setTextureUniform(key, value);
      } else if (Array.isArray(value)) {
        let flatArray: number[];
        let valueLength: number;
        if (value.length > 0 && Array.isArray(value[0])) {
          const childArrays = value as number[][];
          const firstChildLength = childArrays[0].length;
          if (childArrays.every((arr) => arr.length === firstChildLength)) {
            flatArray = childArrays.flat();
            valueLength = firstChildLength;
          } else {
            console.warn(`All child arrays must be the same length for ${key}`);
            return;
          }
        } else {
          flatArray = value as number[];
          valueLength = flatArray.length;
        }
        switch (valueLength) {
          case 2:
            this.gl.uniform2fv(location, flatArray);
            break;
          case 3:
            this.gl.uniform3fv(location, flatArray);
            break;
          case 4:
            this.gl.uniform4fv(location, flatArray);
            break;
          case 9:
            this.gl.uniformMatrix3fv(location, false, flatArray);
            break;
          case 16:
            this.gl.uniformMatrix4fv(location, false, flatArray);
            break;
          default:
            console.warn(`Unsupported uniform array length: ${valueLength}`);
        }
      } else if (typeof value === "number") {
        this.gl.uniform1f(location, value);
      } else if (typeof value === "boolean") {
        this.gl.uniform1i(location, value ? 1 : 0);
      } else {
        console.warn(
          `Unsupported uniform type for ${key}: ${typeof value}`,
        );
      }
    });
  };

  /** Current total animation time from 0ms */
  getCurrentFrame = () => {
    return this.currentFrame;
  };

  /** Set a frame for a deterministic result (milliseconds from zero) */
  setFrame = (newFrame: number) => {
    this.currentFrame = newFrame;
    this.lastRenderTime = performance.now();
    this.render(performance.now());
  };

  /** Set an animation speed (or 0 to stop animation) */
  setSpeed = (newSpeed = 1) => {
    this.speed = newSpeed;
    this.setCurrentSpeed(document.hidden ? 0 : newSpeed);
  };

  setCurrentSpeed = (newSpeed: number) => {
    this.currentSpeed = newSpeed;
    if (this.rafId === null && newSpeed !== 0) {
      this.lastRenderTime = performance.now();
      this.rafId = requestAnimationFrame(this.render);
    }
    if (this.rafId !== null && newSpeed === 0) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  /** Limit the number of pixels that will be rendered */
  setMaxPixelCount = (newMaxPixelCount = DEFAULT_MAX_PIXEL_COUNT) => {
    this.maxPixelCount = newMaxPixelCount;
    this.handleResize();
  };

  /** Set the minimum pixel ratio for the shader */
  setMinPixelRatio = (newMinPixelRatio = 2) => {
    this.minPixelRatio = newMinPixelRatio;
    this.handleResize();
  };

  /** Update uniforms (partial set allowed) and re-render once */
  setUniforms = (newUniforms: Record<string, UniformValue>) => {
    this.setUniformValues(newUniforms);
    this.providedUniforms = { ...this.providedUniforms, ...newUniforms };
    this.render(performance.now());
  };

  handleDocumentVisibilityChange = () => {
    this.setCurrentSpeed(document.hidden ? 0 : this.speed);
  };

  /** Dispose of the shader mount, cleaning up all WebGL resources */
  dispose = () => {
    this.hasBeenDisposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.gl && this.program) {
      this.textures.forEach((texture) => {
        this.gl.deleteTexture(texture);
      });
      this.textures.clear();
      this.gl.deleteProgram(this.program);
      this.program = null;
      this.gl.bindBuffer(this.gl.ARRAY_BUFFER, null);
      this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, null);
      this.gl.bindRenderbuffer(this.gl.RENDERBUFFER, null);
      this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null);
      this.gl.getError();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    viewport()?.removeEventListener("resize", this.handleVisualViewportChange);
    document.removeEventListener(
      "visibilitychange",
      this.handleDocumentVisibilityChange,
    );
    this.uniformLocations = {};
    this.canvasElement.remove();
    delete this.parentElement.paperShaderMount;
  };
}

function createShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(
      "An error occurred compiling the shaders: " + gl.getShaderInfoLog(shader),
    );
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): WebGLProgram | null {
  const format = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.MEDIUM_FLOAT);
  const precision = format ? format.precision : null;
  if (precision && precision < 23) {
    vertexSource = vertexSource.replace(
      /precision\s+(lowp|mediump)\s+float;/g,
      "precision highp float;",
    );
    fragmentSource = fragmentSource
      .replace(/precision\s+(lowp|mediump)\s+float/g, "precision highp float")
      .replace(
        /\b(uniform|varying|attribute)\s+(lowp|mediump)\s+(\w+)/g,
        "$1 highp $3",
      );
  }
  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(
      "Unable to initialize the shader program: " +
        gl.getProgramInfoLog(program),
    );
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }
  gl.detachShader(program, vertexShader);
  gl.detachShader(program, fragmentShader);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
  return program;
}

const defaultStyle = `@layer paper-shaders {
  :where([data-paper-shader]) {
    isolation: isolate;
    position: relative;

    & canvas {
      contain: strict;
      display: block;
      position: absolute;
      inset: 0;
      z-index: -1;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      corner-shape: inherit;
    }
  }
}`;

function isSafari() {
  const ua = navigator.userAgent.toLowerCase();
  return ua.includes("safari") && !ua.includes("chrome") && !ua.includes("android");
}

function bestGuessBrowserZoom() {
  const viewportScale = viewport()?.scale ?? 1;
  const viewportWidth = viewport()?.width ?? window.innerWidth;
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;
  const innerWidth = viewportScale * viewportWidth + scrollbarWidth;
  const ratio = window.outerWidth / innerWidth;
  const zoomPercentageRounded = Math.round(100 * ratio);
  if (zoomPercentageRounded % 5 === 0) {
    return zoomPercentageRounded / 100;
  }
  if (zoomPercentageRounded === 33) {
    return 1 / 3;
  }
  if (zoomPercentageRounded === 67) {
    return 2 / 3;
  }
  if (zoomPercentageRounded === 133) {
    return 4 / 3;
  }
  return ratio;
}

const defaultObjectSizing = {
  fit: "contain" as FitOption,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  originX: 0.5,
  originY: 0.5,
  worldWidth: 0,
  worldHeight: 0,
};
const defaultPatternSizing = {
  fit: "none" as FitOption,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  originX: 0.5,
  originY: 0.5,
  worldWidth: 0,
  worldHeight: 0,
};
const ShaderFitOptions = {
  none: 0,
  contain: 1,
  cover: 2,
};

const declarePI = `
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846
`;
const proceduralHash11 = `
  float hash11(float p) {
    p = fract(p * 0.3183099) + 0.1;
    p *= p + 19.19;
    return fract(p * p);
  }
`;
const proceduralHash21 = `
  float hash21(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }
`;
const simplexNoise = `
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

const ditheringFragmentShader = `#version 300 es
precision mediump float;

uniform float u_time;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;
uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform float u_pxSize;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;
uniform float u_shape;
uniform float u_type;

out vec4 fragColor;

${simplexNoise}
${declarePI}
${proceduralHash11}
${proceduralHash21}

float getSimplexNoise(vec2 uv, float t) {
  float noise = .5 * snoise(uv - vec2(0., .3 * t));
  noise += .5 * snoise(2. * uv + vec2(0., .32 * t));

  return noise;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void main() {
  float t = .5 * u_time;

  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec2 shapeUV = normalizedUV;

  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  vec2 givenBoxSize = vec2(u_worldWidth, u_worldHeight);
  givenBoxSize = max(givenBoxSize, vec2(1.)) * u_pixelRatio;
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  float patternBoxRatio = givenBoxSize.x / givenBoxSize.y;
  vec2 boxSize = vec2(
  (u_worldWidth == 0.) ? u_resolution.x : givenBoxSize.x,
  (u_worldHeight == 0.) ? u_resolution.y : givenBoxSize.y
  );

  if (u_shape > 3.5) {
    vec2 objectBoxSize = vec2(0.);
    // fit = none
    objectBoxSize.x = min(boxSize.x, boxSize.y);
    if (u_fit == 1.) { // fit = contain
      objectBoxSize.x = min(u_resolution.x, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      objectBoxSize.x = max(u_resolution.x, u_resolution.y);
    }
    objectBoxSize.y = objectBoxSize.x;
    vec2 objectWorldScale = u_resolution.xy / objectBoxSize;

    shapeUV *= objectWorldScale;
    shapeUV += boxOrigin * (objectWorldScale - 1.);
    shapeUV += vec2(-u_offsetX, u_offsetY);
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
  } else {
    vec2 patternBoxSize = vec2(0.);
    // fit = none
    patternBoxSize.x = patternBoxRatio * min(boxSize.x / patternBoxRatio, boxSize.y);
    float patternWorldNoFitBoxWidth = patternBoxSize.x;
    if (u_fit == 1.) { // fit = contain
      patternBoxSize.x = patternBoxRatio * min(u_resolution.x / patternBoxRatio, u_resolution.y);
    } else if (u_fit == 2.) { // fit = cover
      patternBoxSize.x = patternBoxRatio * max(u_resolution.x / patternBoxRatio, u_resolution.y);
    }
    patternBoxSize.y = patternBoxSize.x / patternBoxRatio;
    vec2 patternWorldScale = u_resolution.xy / patternBoxSize;

    shapeUV += vec2(-u_offsetX, u_offsetY) / patternWorldScale;
    shapeUV += boxOrigin;
    shapeUV -= boxOrigin / patternWorldScale;
    shapeUV *= u_resolution.xy;
    shapeUV /= u_pixelRatio;
    if (u_fit > 0.) {
      shapeUV *= (patternWorldNoFitBoxWidth / patternBoxSize.x);
    }
    shapeUV /= u_scale;
    shapeUV = graphicRotation * shapeUV;
    shapeUV += boxOrigin / patternWorldScale;
    shapeUV -= boxOrigin;
    shapeUV += .5;
  }

  float shape = 0.;
  if (u_shape < 1.5) {
    // Simplex noise
    shapeUV *= .001;

    shape = 0.5 + 0.5 * getSimplexNoise(shapeUV, t);
    shape = smoothstep(0.3, 0.9, shape);

  } else if (u_shape < 2.5) {
    // Warp
    shapeUV *= .003;

    for (float i = 1.0; i < 6.0; i++) {
      shapeUV.x += 0.6 / i * cos(i * 2.5 * shapeUV.y + t);
      shapeUV.y += 0.6 / i * cos(i * 1.5 * shapeUV.x + t);
    }

    shape = .15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
    shape = smoothstep(0.02, 1., shape);

  } else if (u_shape < 3.5) {
    // Dots
    shapeUV *= .05;

    float stripeIdx = floor(2. * shapeUV.x / TWO_PI);
    float rand = hash11(stripeIdx * 10.);
    rand = sign(rand - .5) * pow(.1 + abs(rand), .4);
    shape = sin(shapeUV.x) * cos(shapeUV.y - 5. * rand * t);
    shape = pow(abs(shape), 6.);

  } else if (u_shape < 4.5) {
    // Sine wave
    shapeUV *= 4.;

    float wave = cos(.5 * shapeUV.x - 2. * t) * sin(1.5 * shapeUV.x + t) * (.75 + .25 * cos(3. * t));
    shape = 1. - smoothstep(-1., 1., shapeUV.y + wave);

  } else if (u_shape < 5.5) {
    // Ripple

    float dist = length(shapeUV);
    float waves = sin(pow(dist, 1.7) * 7. - 3. * t) * .5 + .5;
    shape = waves;

  } else if (u_shape < 6.5) {
    // Swirl

    float l = length(shapeUV);
    float angle = 6. * atan(shapeUV.y, shapeUV.x) + 4. * t;
    float twist = 1.2;
    float offset = 1. / pow(max(l, 1e-6), twist) + angle / TWO_PI;
    float mid = smoothstep(0., 1., pow(l, twist));
    shape = mix(0., fract(offset), mid);

  } else {
    // Sphere
    shapeUV *= 2.;

    float d = 1. - pow(length(shapeUV), 2.);
    vec3 pos = vec3(shapeUV, sqrt(max(0., d)));
    vec3 lightPos = normalize(vec3(cos(1.5 * t), .8, sin(1.25 * t)));
    shape = .5 + .5 * dot(lightPos, pos);
    shape *= step(0., d);
  }


  int type = int(floor(u_type));
  float dithering = 0.0;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), shape);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  dithering -= .5;
  float res = step(.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;

  color += bgColor * (1. - opacity);
  opacity += bgOpacity * (1. - opacity);

  fragColor = vec4(color, opacity);
}
`;

const DitheringShapes = {
  simplex: 1,
  warp: 2,
  dots: 3,
  wave: 4,
  ripple: 5,
  swirl: 6,
  sphere: 7,
};
const DitheringTypes = {
  random: 1,
  "2x2": 2,
  "4x4": 3,
  "8x8": 4,
};

const imageDitheringFragmentShader = `#version 300 es
precision mediump float;

uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_originX;
uniform float u_originY;
uniform float u_worldWidth;
uniform float u_worldHeight;
uniform float u_fit;

uniform float u_scale;
uniform float u_rotation;
uniform float u_offsetX;
uniform float u_offsetY;

uniform vec4 u_colorFront;
uniform vec4 u_colorBack;
uniform vec4 u_colorHighlight;

uniform sampler2D u_image;
uniform float u_imageAspectRatio;

uniform float u_type;
uniform float u_pxSize;
uniform bool u_originalColors;
uniform bool u_inverted;
uniform float u_colorSteps;

out vec4 fragColor;


${proceduralHash21}
${declarePI}

float getUvFrame(vec2 uv, vec2 pad) {
  float aa = 0.0001;

  float left   = smoothstep(-pad.x, -pad.x + aa, uv.x);
  float right  = smoothstep(1.0 + pad.x, 1.0 + pad.x - aa, uv.x);
  float bottom = smoothstep(-pad.y, -pad.y + aa, uv.y);
  float top    = smoothstep(1.0 + pad.y, 1.0 + pad.y - aa, uv.y);

  return left * right * bottom * top;
}

vec2 getImageUV(vec2 uv) {
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(u_resolution.x / u_imageAspectRatio, u_resolution.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = u_resolution.xy / imageBoxSize;

  vec2 imageUV = uv;
  imageUV *= imageBoxScale;
  imageUV += boxOrigin * (imageBoxScale - 1.);
  imageUV += graphicOffset;
  imageUV /= u_scale;
  imageUV.x *= u_imageAspectRatio;
  imageUV = graphicRotation * imageUV;
  imageUV.x /= u_imageAspectRatio;

  imageUV += .5;
  imageUV.y = 1. - imageUV.y;

  return imageUV;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void main() {

  float pxSize = u_pxSize * u_pixelRatio;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * u_resolution;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / u_resolution;

  vec2 imageUV = getImageUV(normalizedUV);
  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec4 image = texture(u_image, imageUV);
  float frame = getUvFrame(imageUV, pxSize / u_resolution);

  int type = int(floor(u_type));
  float dithering = 0.0;

  float lum = dot(vec3(.2126, .7152, .0722), image.rgb);
  lum = u_inverted ? (1. - lum) : lum;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), lum);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  float colorSteps = max(floor(u_colorSteps), 1.);
  vec3 color = vec3(0.0);
  float opacity = 1.;

  dithering -= .5;
  float brightness = clamp(lum + dithering / colorSteps, 0.0, 1.0);
  brightness = mix(0.0, brightness, frame);
  brightness = mix(0.0, brightness, image.a);
  float quantLum = floor(brightness * colorSteps + 0.5) / colorSteps;
  quantLum = mix(0.0, quantLum, frame);

  if (u_originalColors == true) {
    vec3 normColor = image.rgb / max(lum, 0.001);
    color = normColor * quantLum;

    float quantAlpha = floor(image.a * colorSteps + 0.5) / colorSteps;
    opacity = mix(quantLum, 1., quantAlpha);
  } else {
    vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
    float fgOpacity = u_colorFront.a;
    vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
    float bgOpacity = u_colorBack.a;
    vec3 hlColor = u_colorHighlight.rgb * u_colorHighlight.a;
    float hlOpacity = u_colorHighlight.a;

    fgColor = mix(fgColor, hlColor, step(1.02 - .02 * u_colorSteps, brightness));
    fgOpacity = mix(fgOpacity, hlOpacity, step(1.02 - .02 * u_colorSteps, brightness));

    color = fgColor * quantLum;
    opacity = fgOpacity * quantLum;
    color += bgColor * (1.0 - opacity);
    opacity += bgOpacity * (1.0 - opacity);
  }

  fragColor = vec4(color, opacity);
}
`;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);
const fallbackColor: number[] = [0, 0, 0, 1];

function getShaderColorFromString(colorString: string | number[]): number[] {
  if (Array.isArray(colorString)) {
    if (colorString.length === 4) return colorString;
    if (colorString.length === 3) return [...colorString, 1];
    return fallbackColor;
  }
  if (typeof colorString !== "string") {
    return fallbackColor;
  }
  let r: number;
  let g: number;
  let b: number;
  let a = 1;
  if (colorString.startsWith("#")) {
    [r, g, b, a] = hexToRgba(colorString);
  } else if (colorString.startsWith("rgb")) {
    [r, g, b, a] = parseRgba(colorString);
  } else if (colorString.startsWith("hsl")) {
    [r, g, b, a] = hslaToRgba(parseHsla(colorString));
  } else {
    console.error("Unsupported color format", colorString);
    return fallbackColor;
  }
  return [clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1), clamp(a, 0, 1)];
}
function hexToRgba(hex: string): number[] {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (hex.length === 6) {
    hex = hex + "ff";
  }
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  const a = parseInt(hex.slice(6, 8), 16) / 255;
  return [r, g, b, a];
}
function parseRgba(rgba: string): number[] {
  const match = rgba.match(
    /^rgba?\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+))?\s*\)$/i,
  );
  if (!match) return [0, 0, 0, 1];
  return [
    parseInt(match[1] ?? "0", 10) / 255,
    parseInt(match[2] ?? "0", 10) / 255,
    parseInt(match[3] ?? "0", 10) / 255,
    match[4] === void 0 ? 1 : parseFloat(match[4]),
  ];
}
function parseHsla(hsla: string): number[] {
  const match = hsla.match(
    /^hsla?\s*\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*([0-9.]+))?\s*\)$/i,
  );
  if (!match) return [0, 0, 0, 1];
  return [
    parseInt(match[1] ?? "0", 10),
    parseInt(match[2] ?? "0", 10),
    parseInt(match[3] ?? "0", 10),
    match[4] === void 0 ? 1 : parseFloat(match[4]),
  ];
}
function hslaToRgba(hsla: number[]): number[] {
  const [h, s, l, a] = hsla;
  const hDecimal = h / 360;
  const sDecimal = s / 100;
  const lDecimal = l / 100;
  let r: number;
  let g: number;
  let b: number;
  if (s === 0) {
    r = g = b = lDecimal;
  } else {
    const hue2rgb = (p2: number, q2: number, t: number) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p2 + (q2 - p2) * 6 * tt;
      if (tt < 1 / 2) return q2;
      if (tt < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - tt) * 6;
      return p2;
    };
    const q =
      lDecimal < 0.5
        ? lDecimal * (1 + sDecimal)
        : lDecimal + sDecimal - lDecimal * sDecimal;
    const p = 2 * lDecimal - q;
    r = hue2rgb(p, q, hDecimal + 1 / 3);
    g = hue2rgb(p, q, hDecimal);
    b = hue2rgb(p, q, hDecimal - 1 / 3);
  }
  return [r, g, b, a];
}

const emptyPixel =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

function getEmptyPixel(): HTMLImageElement | undefined {
  if (typeof window === "undefined") {
    console.warn("Paper Shaders: can’t create an image on the server");
    return void 0;
  }
  const img = new Image();
  img.src = emptyPixel;
  return img;
}

import type {
  CSSProperties,
  HTMLAttributes,
  PointerEvent as ReactPointerEvent,
  ReactNode,
} from "react";

/** User-provided uniforms; strings are image URLs loaded before mount. */
type UniformsInput = Record<string, UniformValue | string>;

function setMinImageSize(img: HTMLImageElement) {
  if (img.naturalWidth < 1024 && img.naturalHeight < 1024) {
    if (img.naturalWidth < 1 || img.naturalHeight < 1) {
      return;
    }
    const aspect = img.naturalWidth / img.naturalHeight;
    img.width = Math.round(aspect > 1 ? 1024 * aspect : 1024);
    img.height = Math.round(aspect > 1 ? 1024 : 1024 / aspect);
  }
}

/** Resolves image-URL uniforms into HTMLImageElements before mounting. */
async function processUniforms(
  uniformsProp: UniformsInput,
): Promise<Record<string, UniformValue>> {
  const processedUniforms: Record<string, UniformValue> = {};
  const imageLoadPromises: Promise<void>[] = [];
  const isValidUrl = (url: string) => {
    try {
      if (url.startsWith("/")) return true;
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };
  const isExternalUrl = (url: string) => {
    try {
      if (url.startsWith("/")) return false;
      const urlObject = new URL(url, window.location.origin);
      return urlObject.origin !== window.location.origin;
    } catch {
      return false;
    }
  };
  Object.entries(uniformsProp).forEach(([key, value]) => {
    if (typeof value === "string") {
      if (!value) {
        const empty = getEmptyPixel();
        if (empty) processedUniforms[key] = empty;
        return;
      }
      if (!isValidUrl(value)) {
        console.warn(
          `Uniform "${key}" has invalid URL "${value}". Skipping image loading.`,
        );
        return;
      }
      const imagePromise = new Promise<void>((resolve, reject) => {
        const img = new Image();
        if (isExternalUrl(value)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          setMinImageSize(img);
          processedUniforms[key] = img;
          resolve();
        };
        img.onerror = () => {
          console.error(`Could not set uniforms. Failed to load image at ${value}`);
          reject(new Error(`Failed to load image at ${value}`));
        };
        img.src = value;
      });
      imageLoadPromises.push(imagePromise);
    } else if (value instanceof HTMLImageElement) {
      setMinImageSize(value);
      processedUniforms[key] = value;
    } else {
      processedUniforms[key] = value;
    }
  });
  await Promise.all(imageLoadPromises);
  return processedUniforms;
}

interface ShaderMountViewProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  fragmentShader: string;
  uniforms: UniformsInput;
  webGlContextAttributes?: WebGLContextAttributes;
  speed?: number;
  frame?: number;
  width?: number | string;
  height?: number | string;
  minPixelRatio?: number;
  maxPixelCount?: number;
  mipmaps?: string[];
  style?: CSSProperties;
}

function ShaderMountView({
  fragmentShader,
  uniforms: uniformsProp,
  webGlContextAttributes,
  speed = 0,
  frame = 0,
  width,
  height,
  minPixelRatio,
  maxPixelCount,
  mipmaps,
  style,
  ...divProps
}: ShaderMountViewProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const divRef = useRef<HTMLDivElement | null>(null);
  const shaderMountRef = useRef<ShaderMount | null>(null);
  const webGlContextAttributesRef = useRef(webGlContextAttributes);

  useEffect(() => {
    let cancelled = false;
    const initShader = async () => {
      let uniforms: Record<string, UniformValue>;
      try {
        uniforms = await processUniforms(uniformsProp);
      } catch {
        return;
      }
      if (cancelled || !divRef.current || shaderMountRef.current) return;
      shaderMountRef.current = new ShaderMount(
        divRef.current,
        fragmentShader,
        uniforms,
        webGlContextAttributesRef.current,
        speed,
        frame,
        minPixelRatio,
        maxPixelCount,
        mipmaps,
      );
      setIsInitialized(true);
    };
    void initShader();
    return () => {
      cancelled = true;
      shaderMountRef.current?.dispose();
      shaderMountRef.current = null;
    };
    // Intentionally re-mounts only when the shader source changes; uniform
    // updates are handled by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragmentShader]);

  useEffect(() => {
    let isStale = false;
    const updateUniforms = async () => {
      let uniforms: Record<string, UniformValue>;
      try {
        uniforms = await processUniforms(uniformsProp);
      } catch {
        return;
      }
      if (!isStale) {
        shaderMountRef.current?.setUniforms(uniforms);
      }
    };
    void updateUniforms();
    return () => {
      isStale = true;
    };
  }, [uniformsProp, isInitialized]);

  useEffect(() => {
    shaderMountRef.current?.setSpeed(speed);
  }, [speed, isInitialized]);

  useEffect(() => {
    shaderMountRef.current?.setMaxPixelCount(maxPixelCount);
  }, [maxPixelCount, isInitialized]);

  useEffect(() => {
    shaderMountRef.current?.setMinPixelRatio(minPixelRatio);
  }, [minPixelRatio, isInitialized]);

  useEffect(() => {
    shaderMountRef.current?.setFrame(frame);
  }, [frame, isInitialized]);

  return (
    <div
      ref={divRef}
      style={
        width !== void 0 || height !== void 0
          ? {
              width:
                typeof width === "string" && isNaN(+width) === false
                  ? +width
                  : width,
              height:
                typeof height === "string" && isNaN(+height) === false
                  ? +height
                  : height,
              ...style,
            }
          : style
      }
      {...divProps}
    />
  );
}

type FitOption = keyof typeof ShaderFitOptions;
type DitheringShape = keyof typeof DitheringShapes;
type DitheringType = keyof typeof DitheringTypes;

interface DitheringProps extends HTMLAttributes<HTMLDivElement> {
  speed?: number;
  frame?: number;
  colorBack?: string | number[];
  colorFront?: string | number[];
  shape?: DitheringShape;
  type?: DitheringType;
  pxSize?: number;
  size?: number;
  fit?: FitOption;
  scale?: number;
  rotation?: number;
  originX?: number;
  originY?: number;
  offsetX?: number;
  offsetY?: number;
  worldWidth?: number;
  worldHeight?: number;
  webGlContextAttributes?: WebGLContextAttributes;
  minPixelRatio?: number;
  maxPixelCount?: number;
  mipmaps?: string[];
}

const Dithering = memo(function DitheringImpl({
  speed = defaultPreset.params.speed,
  frame = defaultPreset.params.frame,
  colorBack = defaultPreset.params.colorBack,
  colorFront = defaultPreset.params.colorFront,
  shape = defaultPreset.params.shape,
  type = defaultPreset.params.type,
  pxSize,
  size = pxSize === void 0 ? defaultPreset.params.size : pxSize,
  fit = defaultPreset.params.fit,
  scale = defaultPreset.params.scale,
  rotation = defaultPreset.params.rotation,
  originX = defaultPreset.params.originX,
  originY = defaultPreset.params.originY,
  offsetX = defaultPreset.params.offsetX,
  offsetY = defaultPreset.params.offsetY,
  worldWidth = defaultPreset.params.worldWidth,
  worldHeight = defaultPreset.params.worldHeight,
  ...props
}: DitheringProps) {
  const uniforms: UniformsInput = {
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorFront: getShaderColorFromString(colorFront),
    u_shape: DitheringShapes[shape],
    u_type: DitheringTypes[type],
    u_pxSize: size,
    u_fit: ShaderFitOptions[fit],
    u_scale: scale,
    u_rotation: rotation,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  };
  return (
    <ShaderMountView
      {...props}
      speed={speed}
      frame={frame}
      fragmentShader={ditheringFragmentShader}
      uniforms={uniforms}
    />
  );
});

interface ImageDitheringProps extends HTMLAttributes<HTMLDivElement> {
  speed?: number;
  frame?: number;
  colorFront?: string | number[];
  colorBack?: string | number[];
  colorHighlight?: string | number[];
  image?: string | HTMLImageElement;
  type?: DitheringType;
  colorSteps?: number;
  originalColors?: boolean;
  inverted?: boolean;
  pxSize?: number;
  size?: number;
  fit?: FitOption;
  scale?: number;
  rotation?: number;
  originX?: number;
  originY?: number;
  offsetX?: number;
  offsetY?: number;
  worldWidth?: number;
  worldHeight?: number;
  webGlContextAttributes?: WebGLContextAttributes;
  minPixelRatio?: number;
  maxPixelCount?: number;
  mipmaps?: string[];
}

const ImageDithering = memo(function ImageDitheringImpl({
  speed = defaultPreset2.params.speed,
  frame = defaultPreset2.params.frame,
  colorFront = defaultPreset2.params.colorFront,
  colorBack = defaultPreset2.params.colorBack,
  colorHighlight = defaultPreset2.params.colorHighlight,
  image = "",
  type = defaultPreset2.params.type,
  colorSteps = defaultPreset2.params.colorSteps,
  originalColors = defaultPreset2.params.originalColors,
  inverted = defaultPreset2.params.inverted,
  pxSize,
  size = pxSize === void 0 ? defaultPreset2.params.size : pxSize,
  fit = defaultPreset2.params.fit,
  scale = defaultPreset2.params.scale,
  rotation = defaultPreset2.params.rotation,
  originX = defaultPreset2.params.originX,
  originY = defaultPreset2.params.originY,
  offsetX = defaultPreset2.params.offsetX,
  offsetY = defaultPreset2.params.offsetY,
  worldWidth = defaultPreset2.params.worldWidth,
  worldHeight = defaultPreset2.params.worldHeight,
  ...props
}: ImageDitheringProps) {
  const uniforms: UniformsInput = {
    u_image: image,
    u_colorFront: getShaderColorFromString(colorFront),
    u_colorBack: getShaderColorFromString(colorBack),
    u_colorHighlight: getShaderColorFromString(colorHighlight),
    u_type: DitheringTypes[type],
    u_pxSize: size,
    u_colorSteps: colorSteps,
    u_originalColors: originalColors,
    u_inverted: inverted,
    u_fit: ShaderFitOptions[fit],
    u_rotation: rotation,
    u_scale: scale,
    u_offsetX: offsetX,
    u_offsetY: offsetY,
    u_originX: originX,
    u_originY: originY,
    u_worldWidth: worldWidth,
    u_worldHeight: worldHeight,
  };
  return (
    <ShaderMountView
      {...props}
      speed={speed}
      frame={frame}
      fragmentShader={imageDitheringFragmentShader}
      uniforms={uniforms}
    />
  );
});

const defaultPreset = {
  name: "Default",
  params: {
    ...defaultPatternSizing,
    speed: 1,
    frame: 0,
    scale: 0.6,
    colorBack: "#000000",
    colorFront: "#00b2ff",
    shape: "sphere" as DitheringShape,
    type: "4x4" as DitheringType,
    size: 2,
  },
};

const defaultPreset2 = {
  name: "Default",
  params: {
    ...defaultObjectSizing,
    fit: "cover" as FitOption,
    speed: 0,
    frame: 0,
    colorFront: "#94ffaf",
    colorBack: "#000c38",
    colorHighlight: "#eaff94",
    type: "8x8" as DitheringType,
    size: 2,
    colorSteps: 2,
    originalColors: false,
    inverted: false,
  },
};

const REF = 741;
/** Longest headline the ticket will break before shrinking to fit. */
const NAME_MAX_LINES = 4;

interface TicketGeometry {
  aspect: number;
  cornerRadius: number;
  notchRadius: number;
  perforation: number;
}

interface TicketLayout {
  padding: number;
  labelTop: number;
  labelSize: number;
  labelLead: number;
  labelTracking: number;
  nameTop: number;
  nameSize: number;
  nameLead: number;
  nameTracking: number;
  footerTop: number;
  footerSize: number;
  footerLead: number;
  footerTracking: number;
  stubSize: number;
  stubTracking: number;
  stubOpacity: number;
  watermarkSize: number;
  watermarkOpacity: number;
  watermarkColor: string;
  inkColor: string;
}

interface TicketTexture {
  engine: "generative" | "image";
  colorBack: string;
  colorFront: string;
  colorHighlight: string;
  shape: DitheringShape;
  type: DitheringType;
  size: number;
  colorSteps: number;
  originalColors: boolean;
  scale: number;
  rotation: number;
  offsetX: number;
  offsetY: number;
  speed: number;
}

interface TicketGradient {
  centreX: number;
  centreY: number;
  radius: number;
  midStop: number;
  colorLight: string;
  colorMid: string;
  colorDark: string;
}

const TICKET_GEOMETRY: TicketGeometry = {
  aspect: 741 / 425,
  cornerRadius: 25 / REF,
  notchRadius: 21 / REF,
  perforation: 562 / REF,
};
const TICKET_LAYOUT: TicketLayout = {
  padding: 57 / REF,
  labelTop: 58 / REF,
  labelSize: 19.72 / REF,
  labelLead: 28 / REF,
  labelTracking: 0.016,
  nameTop: 185 / REF,
  nameSize: 64.79 / REF,
  nameLead: 65 / REF,
  nameTracking: -0.01,
  footerTop: 348 / REF,
  footerSize: 19.72 / REF,
  footerLead: 28 / REF,
  footerTracking: 0.016,
  stubSize: 67.61 / REF,
  stubTracking: 0,
  stubOpacity: 0.92,
  watermarkSize: 144 / REF,
  watermarkOpacity: 0.6,
  watermarkColor: "#ffdcbe",
  // Near-black print: #5a3520 only reached 3.4:1 on the orange stock,
  // under the WCAG AA floor for the 10px label and footer lines.
  inkColor: "#2f1608",
};
const TICKET_TEXTURE: TicketTexture = {
  engine: "generative",
  colorBack: "#ef671c",
  colorFront: "#ffc691",
  colorHighlight: "#fe9046",
  shape: "warp",
  type: "random",
  size: 0.5,
  colorSteps: 4,
  originalColors: true,
  scale: 1,
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  speed: 0.4,
};
const TICKET_GRADIENT: TicketGradient = {
  centreX: 0.62,
  centreY: 0.3,
  radius: 0.58,
  midStop: 0.45,
  colorLight: "#ffc691",
  colorMid: "#fe9046",
  colorDark: "#ef671c",
};
const TICKET_STYLE = {
  texture: TICKET_TEXTURE,
  gradient: TICKET_GRADIENT,
};

function ticketClipPath(
  width: number,
  height: number,
  geometry: TicketGeometry = TICKET_GEOMETRY,
): string {
  const r = geometry.cornerRadius * width;
  const n = geometry.notchRadius * width;
  const p = geometry.perforation * width;
  return [
    `M ${r} 0`,
    `L ${p - n} 0`,
    `A ${n} ${n} 0 0 0 ${p + n} 0`,
    `L ${width - r} 0`,
    `A ${r} ${r} 0 0 0 ${width} ${r}`,
    `L ${width} ${height - r}`,
    `A ${r} ${r} 0 0 0 ${width - r} ${height}`,
    `L ${p + n} ${height}`,
    `A ${n} ${n} 0 0 0 ${p - n} ${height}`,
    `L ${r} ${height}`,
    `A ${r} ${r} 0 0 0 0 ${height - r}`,
    `L 0 ${r}`,
    `A ${r} ${r} 0 0 0 ${r} 0`,
    "Z",
  ].join(" ");
}

/**
 * Approximate advance width (em) of a glyph in the ticket's uppercase
 * grotesque. Calibrated against the rendered footer line so the wrap
 * estimates below agree with what the browser actually lays out.
 */
const CHAR_EM: Record<string, number> = {
  " ": 0.3,
  "!": 0.3,
  "'": 0.25,
  ",": 0.3,
  "-": 0.4,
  ".": 0.3,
  "/": 0.4,
  ":": 0.3,
  ";": 0.3,
  "&": 0.7,
  "·": 0.35,
  "–": 0.6,
  "—": 1,
  D: 0.7,
  E: 0.6,
  F: 0.58,
  G: 0.72,
  I: 0.3,
  J: 0.45,
  L: 0.55,
  M: 0.86,
  O: 0.72,
  P: 0.62,
  Q: 0.72,
  S: 0.6,
  T: 0.6,
  W: 0.9,
};
const DIGIT_EM = 0.58;
const DEFAULT_CHAR_EM = 0.66;

function charEm(ch: string): number {
  if (ch >= "0" && ch <= "9") return DIGIT_EM;
  const exact = CHAR_EM[ch];
  if (exact !== undefined) return exact;
  const upper = ch.toUpperCase();
  if (upper !== ch) return CHAR_EM[upper] ?? DEFAULT_CHAR_EM;
  return DEFAULT_CHAR_EM;
}

function lineWidthEm(line: string, tracking: number): number {
  let em = 0;
  for (const ch of line) em += charEm(ch);
  return em + tracking * line.length;
}

/** Smallest size the label and footer lines are allowed to shrink to. */
const MIN_PRINT_PX = 9.5;
/** Fudge factor so a borderline wrap estimate errs toward fewer lines. */
const WRAP_SAFETY = 1.05;

/** Estimated number of wrapped lines for `text` in a `box`-wide column. */
function estimateLines(
  text: string,
  fontSize: number,
  box: number,
  tracking: number,
): number {
  if (box <= 0 || fontSize <= 0) return 1;
  const needed = lineWidthEm(text, tracking) * fontSize * WRAP_SAFETY;
  return Math.max(1, Math.ceil(needed / box));
}

/** All ways to cut `words` into `k` non-empty consecutive groups. */
function compositions(words: string[], k: number): string[][] {
  if (k <= 1) return [[words.join(" ")]];
  const cuts = words.length - 1;
  const out: string[][] = [];
  const build = (start: number, left: number, acc: string[]) => {
    if (left === 1) {
      out.push([...acc, words.slice(start).join(" ")]);
      return;
    }
    for (let end = start + 1; end <= words.length - (left - 1); end++) {
      acc.push(words.slice(start, end).join(" "));
      build(end, left - 1, acc);
      acc.pop();
    }
  };
  if (cuts >= k - 1) build(0, k, []);
  return out.length > 0 ? out : [[words.join(" ")]];
}

interface NameFitOpts {
  availableWidth: number;
  availableHeight: number;
  fontSize: number;
  lineHeight: number;
  tracking: number;
  maxLines: number;
}

function scaleForLines(lines: string[], opts: NameFitOpts): number {
  const { availableWidth, availableHeight, fontSize, lineHeight, tracking } =
    opts;
  if (lines.length === 0 || fontSize <= 0) return 1;
  const widest = Math.max(...lines.map((l) => lineWidthEm(l, tracking)));
  const widthScale = availableWidth > 0 ? availableWidth / (widest * fontSize) : 1;
  const block = lines.length * lineHeight;
  const heightScale = availableHeight > 0 && block > 0 ? availableHeight / block : 1;
  return Math.max(0.05, Math.min(1, widthScale, heightScale));
}

/**
 * Break a headline into up to `maxLines` lines and return the scale at
 * which the block still fits its box. Every split of every line count is
 * tried, so long names ("Abdul Kalam Technical University") settle on a
 * balanced 4-line break instead of collapsing to an unreadable size.
 */
function fitName(
  name: string,
  opts: NameFitOpts,
): { lines: string[]; scale: number } {
  const clean = name.trim().replace(/\s+/g, " ").toUpperCase();
  const words = clean ? clean.split(" ") : [];
  if (words.length === 0) return { lines: [], scale: 1 };
  const maxLines = Math.max(1, Math.min(opts.maxLines, words.length));
  let best: { lines: string[]; scale: number } = {
    lines: [words.join(" ")],
    scale: 0,
  };
  for (let k = 1; k <= maxLines; k++) {
    for (const lines of compositions(words, k)) {
      const scale = scaleForLines(lines, opts);
      if (scale > best.scale + 1e-4) best = { lines, scale };
    }
  }
  return best;
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(MOTION_QUERY);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
}

function useDrift(speed: number) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reduced = usePrefersReducedMotion();
  const active = speed > 0 && !reduced;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = ((now - start) / 1e3) * speed;
      setOffset({ x: 0.06 * Math.sin(0.37 * t), y: 0.045 * Math.cos(0.23 * t) });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, speed]);
  return active ? offset : { x: 0, y: 0 };
}

function gradientDataUrl(g: TicketGradient, aspect: number): string {
  if (typeof document === "undefined") return "";
  const w = 512;
  const h = Math.max(1, Math.round(w / aspect));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = g.colorDark;
  ctx.fillRect(0, 0, w, h);
  const radial = ctx.createRadialGradient(
    w * g.centreX,
    h * g.centreY,
    0,
    w * g.centreX,
    h * g.centreY,
    Math.max(1, w * g.radius),
  );
  radial.addColorStop(0, g.colorLight);
  radial.addColorStop(Math.min(0.99, Math.max(0.01, g.midStop)), g.colorMid);
  radial.addColorStop(1, g.colorDark);
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);
  return canvas.toDataURL("image/png");
}

interface TicketCardProps {
  name: string;
  presenter: string;
  event: string;
  /** Shorter stand-in for `event` used when the full text will not fit. */
  eventShort?: string;
  venue: string;
  dates: string;
  stubText: string;
  watermark: string;
  width?: number;
  geometry?: TicketGeometry;
  layout?: TicketLayout;
  texture?: TicketTexture;
  gradient?: TicketGradient;
  className?: string;
}

function TicketCard({
  name,
  presenter,
  event,
  eventShort,
  venue,
  dates,
  stubText,
  watermark,
  width = REF,
  geometry = TICKET_GEOMETRY,
  layout = TICKET_LAYOUT,
  texture = TICKET_TEXTURE,
  gradient = TICKET_GRADIENT,
  className,
}: TicketCardProps) {
  const height = width / geometry.aspect;
  const perfX = geometry.perforation * width;
  const pad = layout.padding * width;
  const reduced = usePrefersReducedMotion();
  const drift = useDrift(texture.engine === "image" ? (texture.speed ?? 0) : 0);

  // The label and footer are the ticket's small print: at the width of the
  // site's prose column the proportional 19.72px would land near 7px, so
  // both are floored and the line height is scaled with them.
  const labelFont = Math.max(MIN_PRINT_PX, layout.labelSize * width);
  const labelLead = labelFont * (layout.labelLead / layout.labelSize);
  const labelBox = perfX - pad * 2;
  const labelRoom =
    (layout.nameTop - layout.labelTop) * width - 0.012 * width;
  const maxLabelLines = Math.max(2, Math.floor(labelRoom / labelLead));
  const presenterLines = estimateLines(
    presenter,
    labelFont,
    labelBox,
    layout.labelTracking,
  );
  const labelEvent = (() => {
    const full = event;
    const short =
      eventShort && eventShort !== event ? eventShort : "";
    const linesFor = (text: string) =>
      estimateLines(text, labelFont, labelBox, layout.labelTracking);
    if (presenterLines + linesFor(full) <= maxLabelLines) return full;
    if (short && presenterLines + linesFor(short) <= maxLabelLines) {
      return short;
    }
    return full;
  })();

  const footerFont = Math.max(MIN_PRINT_PX, layout.footerSize * width);
  const footerLead = footerFont * (layout.footerLead / layout.footerSize);
  const footerBox = perfX - pad;
  const city = venue.split(",")[0]?.trim() ?? "";
  const compactDates = dates.replace(/\s*[—–]\s*/g, "—");
  const fullFooter = city ? `${venue} · ${dates}` : dates;
  const shortFooter = city ? `${city} · ${compactDates}` : compactDates;
  const linesForFooter = (text: string) =>
    estimateLines(text, footerFont, footerBox, layout.footerTracking);
  const footerText =
    linesForFooter(fullFooter) <= 1 ? fullFooter : shortFooter;

  const { lines, scale } = fitName(name, {
    availableWidth: perfX - pad - 0.02 * width,
    availableHeight:
      (layout.footerTop - layout.nameTop) * width - 0.02 * width,
    fontSize: layout.nameSize * width,
    lineHeight: layout.nameLead * width,
    tracking: layout.nameTracking,
    maxLines: NAME_MAX_LINES,
  });
  const sourceImage = useMemo(
    () =>
      texture.engine === "image" ? gradientDataUrl(gradient, geometry.aspect) : "",
    [texture.engine, gradient, geometry.aspect],
  );
  const shaderStyle: CSSProperties = {
    position: "absolute",
    inset: 0,
    width,
    height,
  };
  return (
    <div
      className={`relative select-none ${className ?? ""}`}
      style={{
        width,
        height,
        clipPath: `path('${ticketClipPath(width, height, geometry)}')`,
      }}
    >
      <div
        className="absolute inset-0"
        style={{ background: texture.colorBack }}
      />
      {texture.engine === "image" && sourceImage ? (
        <ImageDithering
          image={sourceImage}
          colorBack={texture.colorBack}
          colorFront={texture.colorFront}
          colorHighlight={texture.colorHighlight}
          type={texture.type}
          size={texture.size}
          colorSteps={texture.colorSteps}
          originalColors={texture.originalColors}
          scale={texture.scale}
          rotation={texture.rotation}
          offsetX={texture.offsetX + drift.x}
          offsetY={texture.offsetY + drift.y}
          fit="cover"
          style={shaderStyle}
        />
      ) : (
        <Dithering
          colorBack={texture.colorBack}
          colorFront={texture.colorFront}
          shape={texture.shape}
          type={texture.type}
          size={texture.size}
          scale={texture.scale}
          rotation={texture.rotation}
          offsetX={texture.offsetX}
          offsetY={texture.offsetY}
          speed={reduced ? 0 : texture.speed}
          style={shaderStyle}
        />
      )}
      <div
        className="absolute top-0 bottom-0"
        style={{
          left: perfX,
          width: Math.max(1, 22e-4 * width),
          backgroundImage: `repeating-linear-gradient(to bottom, ${layout.inkColor}55 0 ${0.012 * width}px, transparent ${0.012 * width}px ${0.024 * width}px)`,
        }}
      />
      <div
        className="pointer-events-none absolute grid place-items-center font-bold tabular-nums"
        style={{
          left: perfX,
          top: 0,
          width: width - perfX,
          height,
          color: layout.watermarkColor,
          opacity: layout.watermarkOpacity,
        }}
      >
        <span
          style={{
            writingMode: "vertical-rl",
            fontSize: layout.watermarkSize * width,
            lineHeight: 1,
            letterSpacing: "-0.04em",
          }}
        >
          {watermark}
        </span>
      </div>
      <div
        className="absolute inset-0"
        style={{ color: layout.inkColor }}
      >
        <div
          className="absolute overflow-hidden whitespace-pre-wrap uppercase"
          style={{
            left: pad,
            top: layout.labelTop * width,
            width: labelBox,
            maxHeight: labelRoom,
            fontSize: labelFont,
            lineHeight: `${labelLead}px`,
            letterSpacing: `${layout.labelTracking}em`,
          }}
        >
          {presenter}
          {"\n"}
          {labelEvent}
        </div>
        <div
          className="absolute font-medium"
          style={{
            left: layout.padding * width,
            top: layout.nameTop * width,
            fontSize: layout.nameSize * width * scale,
            lineHeight: `${layout.nameLead * width * scale}px`,
            letterSpacing: `${layout.nameTracking}em`,
          }}
        >
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
        <div
          className="absolute overflow-hidden whitespace-nowrap uppercase"
          style={{
            left: pad,
            top: layout.footerTop * width,
            width: footerBox,
            fontSize: footerFont,
            lineHeight: `${footerLead}px`,
            letterSpacing: `${layout.footerTracking}em`,
          }}
        >
          {footerText}
        </div>
        <div
          className="absolute grid place-items-center font-medium whitespace-nowrap uppercase"
          style={{
            left: perfX,
            top: 0,
            width: width - perfX,
            height,
            fontSize: layout.stubSize * width,
            letterSpacing: `${layout.stubTracking}em`,
            opacity: layout.stubOpacity,
          }}
        >
          <span style={{ writingMode: "vertical-rl" }}>{stubText}</span>
        </div>
      </div>
    </div>
  );
}

interface TiltProps {
  children: ReactNode;
  clipPath?: string;
  maxTilt?: number;
  scale?: number;
  glare?: number;
  className?: string;
}

function TiltCard({
  children,
  clipPath,
  maxTilt = 9,
  scale = 1.02,
  glare = 0.16,
  className,
}: TiltProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const reduced = usePrefersReducedMotion();
  const onMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (reduced) return;
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1200px) rotateX(${-(dy * 2) * maxTilt}deg) rotateY(${dx * 2 * maxTilt}deg) scale(${scale})`;
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(38% 55% at ${(dx + 0.5) * 100}% ${(dy + 0.5) * 100}%, rgba(255,255,255,${glare}) 0%, rgba(255,255,255,0) 70%)`;
      }
    },
    [maxTilt, scale, glare, reduced],
  );
  const onLeave = useCallback(() => {
    setHovering(false);
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)";
    }
    if (glareRef.current) glareRef.current.style.background = "transparent";
  }, []);
  return (
    <div
      ref={cardRef}
      data-tilt-card=""
      onPointerEnter={() => setHovering(true)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative w-fit will-change-transform ${className ?? ""}`}
      style={{
        transition: hovering
          ? "none"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
        transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)",
        transformStyle: "preserve-3d",
      }}
    >
      {children}
      {glare > 0 && (
        <div
          ref={glareRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath,
            transition: hovering ? "none" : "background 420ms ease-out",
          }}
        />
      )}
    </div>
  );
}

interface TiltOptions {
  maxTilt?: number;
  scale?: number;
  glare?: number;
  className?: string;
}

function AdmitOneTicket({
  tilt,
  ...props
}: TicketCardProps & { tilt?: false | TiltOptions }) {
  const width = props.width ?? REF;
  const geometry = props.geometry ?? TICKET_GEOMETRY;
  if (tilt === false) return <TicketCard {...props} />;
  return (
    <TiltCard
      clipPath={`path('${ticketClipPath(width, width / geometry.aspect, geometry)}')`}
      {...(tilt ?? {})}
    >
      <TicketCard {...props} />
    </TiltCard>
  );
}

export {
  AdmitOneTicket,
  TICKET_GEOMETRY,
  TICKET_GRADIENT,
  TICKET_LAYOUT,
  TICKET_STYLE,
  TICKET_TEXTURE,
  TicketCard,
  TiltCard,
  ticketClipPath,
};
export default AdmitOneTicket;
