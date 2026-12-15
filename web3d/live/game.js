// BizSim 3D: the game. Recovered from the published page (Oct 11 build) because this source was never
// committed. Variable names are the originals wherever the code matched src/game and web3d/src, and the
// short names that remain belong to code that only existed in the published build (tutorial, growth panel,
// sound, interiors...). Build with:  npm run build:live   (see web3d/live/README.md)
import * as THREE7 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import { Clock as on, HalfFloatType as an, NoBlending as sn, Vector2, WebGLRenderTarget as rn } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var CopyShader = {
  name: "CopyShader",
  uniforms: { tDiffuse: { value: null }, opacity: { value: 1 } },
  vertexShader: `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
  fragmentShader: `

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`
};
import { ShaderMaterial, UniformsUtils as nn } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import { BufferGeometry, Float32BufferAttribute, OrthographicCamera, Mesh } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var Pass = class {
  constructor() {
    this.isPass = true, this.enabled = true, this.needsSwap = true, this.clear = false, this.renderToScreen = false;
  }
  setSize() {
  }
  render() {
    console.error("THREE.Pass: .render() must be implemented in derived pass.");
  }
  dispose() {
  }
}, _camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1), FullscreenTriangleGeometry = class extends BufferGeometry {
  constructor() {
    super(), this.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), this.setAttribute("uv", new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
  }
}, _geometry = new FullscreenTriangleGeometry(), FullScreenQuad = class {
  constructor(material) {
    this._mesh = new Mesh(_geometry, material);
  }
  dispose() {
    this._mesh.geometry.dispose();
  }
  render(renderer2) {
    renderer2.render(this._mesh, _camera);
  }
  get material() {
    return this._mesh.material;
  }
  set material(value) {
    this._mesh.material = value;
  }
}, ShaderPass = class extends Pass {
  constructor(shader, textureID) {
    super(), this.textureID = textureID !== void 0 ? textureID : "tDiffuse", shader instanceof ShaderMaterial ? (this.uniforms = shader.uniforms, this.material = shader) : shader && (this.uniforms = nn.clone(shader.uniforms), this.material = new ShaderMaterial({
      name: shader.name !== void 0 ? shader.name : "unspecified",
      defines: Object.assign({}, shader.defines),
      uniforms: this.uniforms,
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader
    })), this.fsQuad = new FullScreenQuad(this.material);
  }
  render(renderer2, writeBuffer, readBuffer) {
    this.uniforms[this.textureID] && (this.uniforms[this.textureID].value = readBuffer.texture), this.fsQuad.material = this.material, this.renderToScreen ? (renderer2.setRenderTarget(null), this.fsQuad.render(renderer2)) : (renderer2.setRenderTarget(writeBuffer), this.clear && renderer2.clear(renderer2.autoClearColor, renderer2.autoClearDepth, renderer2.autoClearStencil), this.fsQuad.render(renderer2));
  }
  dispose() {
    this.material.dispose(), this.fsQuad.dispose();
  }
}, MaskPass = class extends Pass {
  constructor(scene, camera2) {
    super(), this.scene = scene, this.camera = camera2, this.clear = true, this.needsSwap = false, this.inverse = false;
  }
  render(renderer2, writeBuffer, readBuffer) {
    let context = renderer2.getContext(), state2 = renderer2.state;
    state2.buffers.color.setMask(false), state2.buffers.depth.setMask(false), state2.buffers.color.setLocked(true), state2.buffers.depth.setLocked(true);
    let writeValue, clearValue;
    this.inverse ? (writeValue = 0, clearValue = 1) : (writeValue = 1, clearValue = 0), state2.buffers.stencil.setTest(true), state2.buffers.stencil.setOp(context.REPLACE, context.REPLACE, context.REPLACE), state2.buffers.stencil.setFunc(context.ALWAYS, writeValue, 4294967295), state2.buffers.stencil.setClear(clearValue), state2.buffers.stencil.setLocked(true), renderer2.setRenderTarget(readBuffer), this.clear && renderer2.clear(), renderer2.render(this.scene, this.camera), renderer2.setRenderTarget(writeBuffer), this.clear && renderer2.clear(), renderer2.render(this.scene, this.camera), state2.buffers.color.setLocked(false), state2.buffers.depth.setLocked(false), state2.buffers.color.setMask(true), state2.buffers.depth.setMask(true), state2.buffers.stencil.setLocked(false), state2.buffers.stencil.setFunc(context.EQUAL, 1, 4294967295), state2.buffers.stencil.setOp(context.KEEP, context.KEEP, context.KEEP), state2.buffers.stencil.setLocked(true);
  }
}, ClearMaskPass = class extends Pass {
  constructor() {
    super(), this.needsSwap = false;
  }
  render(renderer2) {
    renderer2.state.buffers.stencil.setLocked(false), renderer2.state.buffers.stencil.setTest(false);
  }
}, EffectComposer = class {
  constructor(renderer2, renderTarget) {
    if (this.renderer = renderer2, this._pixelRatio = renderer2.getPixelRatio(), renderTarget === void 0) {
      let size = renderer2.getSize(new Vector2());
      this._width = size.width, this._height = size.height, renderTarget = new rn(this._width * this._pixelRatio, this._height * this._pixelRatio, { type: an }), renderTarget.texture.name = "EffectComposer.rt1";
    } else this._width = renderTarget.width, this._height = renderTarget.height;
    this.renderTarget1 = renderTarget, this.renderTarget2 = renderTarget.clone(), this.renderTarget2.texture.name = "EffectComposer.rt2", this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2, this.renderToScreen = true, this.passes = [], this.copyPass = new ShaderPass(CopyShader), this.copyPass.material.blending = sn, this.clock = new on();
  }
  swapBuffers() {
    let tmp = this.readBuffer;
    this.readBuffer = this.writeBuffer, this.writeBuffer = tmp;
  }
  addPass(pass) {
    this.passes.push(pass), pass.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }
  insertPass(pass, index) {
    this.passes.splice(index, 0, pass), pass.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
  }
  removePass(pass) {
    let index = this.passes.indexOf(pass);
    index !== -1 && this.passes.splice(index, 1);
  }
  isLastEnabledPass(passIndex) {
    for (let i = passIndex + 1; i < this.passes.length; i++) if (this.passes[i].enabled) return false;
    return true;
  }
  render(deltaTime) {
    deltaTime === void 0 && (deltaTime = this.clock.getDelta());
    let currentRenderTarget = this.renderer.getRenderTarget(), maskActive = false;
    for (let i = 0, il = this.passes.length; i < il; i++) {
      let pass = this.passes[i];
      if (pass.enabled !== false) {
        if (pass.renderToScreen = this.renderToScreen && this.isLastEnabledPass(i), pass.render(this.renderer, this.writeBuffer, this.readBuffer, deltaTime, maskActive), pass.needsSwap) {
          if (maskActive) {
            let context = this.renderer.getContext(), stencil = this.renderer.state.buffers.stencil;
            stencil.setFunc(context.NOTEQUAL, 1, 4294967295), this.copyPass.render(this.renderer, this.writeBuffer, this.readBuffer, deltaTime), stencil.setFunc(context.EQUAL, 1, 4294967295);
          }
          this.swapBuffers();
        }
        MaskPass !== void 0 && (pass instanceof MaskPass ? maskActive = true : pass instanceof ClearMaskPass && (maskActive = false));
      }
    }
    this.renderer.setRenderTarget(currentRenderTarget);
  }
  reset(renderTarget) {
    if (renderTarget === void 0) {
      let size = this.renderer.getSize(new Vector2());
      this._pixelRatio = this.renderer.getPixelRatio(), this._width = size.width, this._height = size.height, renderTarget = this.renderTarget1.clone(), renderTarget.setSize(this._width * this._pixelRatio, this._height * this._pixelRatio);
    }
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.renderTarget1 = renderTarget, this.renderTarget2 = renderTarget.clone(), this.writeBuffer = this.renderTarget1, this.readBuffer = this.renderTarget2;
  }
  setSize(width, height) {
    this._width = width, this._height = height;
    let effectiveWidth = this._width * this._pixelRatio, effectiveHeight = this._height * this._pixelRatio;
    this.renderTarget1.setSize(effectiveWidth, effectiveHeight), this.renderTarget2.setSize(effectiveWidth, effectiveHeight);
    for (let i = 0; i < this.passes.length; i++) this.passes[i].setSize(effectiveWidth, effectiveHeight);
  }
  setPixelRatio(pixelRatio) {
    this._pixelRatio = pixelRatio, this.setSize(this._width, this._height);
  }
  dispose() {
    this.renderTarget1.dispose(), this.renderTarget2.dispose(), this.copyPass.dispose();
  }
};
import { Color as pn } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var RenderPass = class extends Pass {
  constructor(scene, camera2, overrideMaterial = null, clearColor = null, clearAlpha = null) {
    super(), this.scene = scene, this.camera = camera2, this.overrideMaterial = overrideMaterial, this.clearColor = clearColor, this.clearAlpha = clearAlpha, this.clear = true, this.clearDepth = false, this.needsSwap = false, this._oldClearColor = new pn();
  }
  render(renderer2, writeBuffer, readBuffer) {
    let oldAutoClear = renderer2.autoClear;
    renderer2.autoClear = false;
    let oldClearAlpha, oldOverrideMaterial;
    this.overrideMaterial !== null && (oldOverrideMaterial = this.scene.overrideMaterial, this.scene.overrideMaterial = this.overrideMaterial), this.clearColor !== null && (renderer2.getClearColor(this._oldClearColor), renderer2.setClearColor(this.clearColor)), this.clearAlpha !== null && (oldClearAlpha = renderer2.getClearAlpha(), renderer2.setClearAlpha(this.clearAlpha)), this.clearDepth == true && renderer2.clearDepth(), renderer2.setRenderTarget(this.renderToScreen ? null : readBuffer), this.clear === true && renderer2.clear(renderer2.autoClearColor, renderer2.autoClearDepth, renderer2.autoClearStencil), renderer2.render(this.scene, this.camera), this.clearColor !== null && renderer2.setClearColor(this._oldClearColor), this.clearAlpha !== null && renderer2.setClearAlpha(oldClearAlpha), this.overrideMaterial !== null && (this.scene.overrideMaterial = oldOverrideMaterial), renderer2.autoClear = oldAutoClear;
  }
};
import { ColorManagement as mn, RawShaderMaterial as Pn, UniformsUtils as Dn, LinearToneMapping as Cn, ReinhardToneMapping as Qn, CineonToneMapping as bn, AgXToneMapping as En, ACESFilmicToneMapping as Mn, SRGBTransfer as yn } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var OutputShader = {
  name: "OutputShader",
  uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: 1 } },
  vertexShader: `
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
  fragmentShader: `
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = OptimizedCineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`
}, OutputPass = class extends Pass {
  constructor() {
    super();
    let shader = OutputShader;
    this.uniforms = Dn.clone(shader.uniforms), this.material = new Pn({
      name: shader.name,
      uniforms: this.uniforms,
      vertexShader: shader.vertexShader,
      fragmentShader: shader.fragmentShader
    }), this.fsQuad = new FullScreenQuad(this.material), this._outputColorSpace = null, this._toneMapping = null;
  }
  render(renderer2, writeBuffer, readBuffer) {
    this.uniforms.tDiffuse.value = readBuffer.texture, this.uniforms.toneMappingExposure.value = renderer2.toneMappingExposure, (this._outputColorSpace !== renderer2.outputColorSpace || this._toneMapping !== renderer2.toneMapping) && (this._outputColorSpace = renderer2.outputColorSpace, this._toneMapping = renderer2.toneMapping, this.material.defines = {}, mn.getTransfer(this._outputColorSpace) === yn && (this.material.defines.SRGB_TRANSFER = ""), this._toneMapping === Cn ? this.material.defines.LINEAR_TONE_MAPPING = "" : this._toneMapping === Qn ? this.material.defines.REINHARD_TONE_MAPPING = "" : this._toneMapping === bn ? this.material.defines.CINEON_TONE_MAPPING = "" : this._toneMapping === Mn ? this.material.defines.ACES_FILMIC_TONE_MAPPING = "" : this._toneMapping === En && (this.material.defines.AGX_TONE_MAPPING = ""), this.material.needsUpdate = true), this.renderToScreen === true ? (renderer2.setRenderTarget(null), this.fsQuad.render(renderer2)) : (renderer2.setRenderTarget(writeBuffer), this.clear && renderer2.clear(renderer2.autoClearColor, renderer2.autoClearDepth, renderer2.autoClearStencil), this.fsQuad.render(renderer2));
  }
  dispose() {
    this.material.dispose(), this.fsQuad.dispose();
  }
};
import { AdditiveBlending, Color as Color3, HalfFloatType as HalfFloatType2, MeshBasicMaterial, ShaderMaterial as ShaderMaterial2, UniformsUtils as UniformsUtils3, Vector2 as Vector22, Vector3, WebGLRenderTarget as WebGLRenderTarget2 } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import { Color as Hn } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var LuminosityHighPassShader = {
  name: "LuminosityHighPassShader",
  shaderID: "luminosityHighPass",
  uniforms: {
    tDiffuse: { value: null },
    luminosityThreshold: { value: 1 },
    smoothWidth: { value: 1 },
    defaultColor: { value: new Hn(0) },
    defaultOpacity: { value: 0 }
  },
  vertexShader: `

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
  fragmentShader: `

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`
}, UnrealBloomPass = class _UnrealBloomPass extends Pass {
  constructor(resolution, strength, radius, threshold) {
    super(), this.strength = strength !== void 0 ? strength : 1, this.radius = radius, this.threshold = threshold, this.resolution = resolution !== void 0 ? new Vector22(resolution.x, resolution.y) : new Vector22(256, 256), this.clearColor = new Color3(0, 0, 0), this.renderTargetsHorizontal = [], this.renderTargetsVertical = [], this.nMips = 5;
    let resx = Math.round(this.resolution.x / 2), resy = Math.round(this.resolution.y / 2);
    this.renderTargetBright = new WebGLRenderTarget2(resx, resy, { type: HalfFloatType2 }), this.renderTargetBright.texture.name = "UnrealBloomPass.bright", this.renderTargetBright.texture.generateMipmaps = false;
    for (let f = 0; f < this.nMips; f++) {
      let renderTargetHorizonal = new WebGLRenderTarget2(resx, resy, { type: HalfFloatType2 });
      renderTargetHorizonal.texture.name = "UnrealBloomPass.h" + f, renderTargetHorizonal.texture.generateMipmaps = false, this.renderTargetsHorizontal.push(renderTargetHorizonal);
      let renderTargetVertical = new WebGLRenderTarget2(resx, resy, { type: HalfFloatType2 });
      renderTargetVertical.texture.name = "UnrealBloomPass.v" + f, renderTargetVertical.texture.generateMipmaps = false, this.renderTargetsVertical.push(renderTargetVertical), resx = Math.round(resx / 2), resy = Math.round(resy / 2);
    }
    let highPassShader = LuminosityHighPassShader;
    this.highPassUniforms = UniformsUtils3.clone(highPassShader.uniforms), this.highPassUniforms.luminosityThreshold.value = threshold, this.highPassUniforms.smoothWidth.value = 0.01, this.materialHighPassFilter = new ShaderMaterial2({
      uniforms: this.highPassUniforms,
      vertexShader: highPassShader.vertexShader,
      fragmentShader: highPassShader.fragmentShader
    }), this.separableBlurMaterials = [];
    let kernelSizeArray = [3, 5, 7, 9, 11];
    resx = Math.round(this.resolution.x / 2), resy = Math.round(this.resolution.y / 2);
    for (let i = 0; i < this.nMips; i++) this.separableBlurMaterials.push(this.getSeperableBlurMaterial(kernelSizeArray[i])), this.separableBlurMaterials[i].uniforms.invSize.value = new Vector22(1 / resx, 1 / resy), resx = Math.round(resx / 2), resy = Math.round(resy / 2);
    this.compositeMaterial = this.getCompositeMaterial(this.nMips), this.compositeMaterial.uniforms.blurTexture1.value = this.renderTargetsVertical[0].texture, this.compositeMaterial.uniforms.blurTexture2.value = this.renderTargetsVertical[1].texture, this.compositeMaterial.uniforms.blurTexture3.value = this.renderTargetsVertical[2].texture, this.compositeMaterial.uniforms.blurTexture4.value = this.renderTargetsVertical[3].texture, this.compositeMaterial.uniforms.blurTexture5.value = this.renderTargetsVertical[4].texture, this.compositeMaterial.uniforms.bloomStrength.value = strength, this.compositeMaterial.uniforms.bloomRadius.value = 0.1;
    let bloomFactors = [1, 0.8, 0.6, 0.4, 0.2];
    this.compositeMaterial.uniforms.bloomFactors.value = bloomFactors, this.bloomTintColors = [
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1),
      new Vector3(1, 1, 1)
    ], this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors;
    let copyShader = CopyShader;
    this.copyUniforms = UniformsUtils3.clone(copyShader.uniforms), this.blendMaterial = new ShaderMaterial2({
      uniforms: this.copyUniforms,
      vertexShader: copyShader.vertexShader,
      fragmentShader: copyShader.fragmentShader,
      blending: AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true
    }), this.enabled = true, this.needsSwap = false, this._oldClearColor = new Color3(), this.oldClearAlpha = 1, this.basic = new MeshBasicMaterial(), this.fsQuad = new FullScreenQuad(null);
  }
  dispose() {
    for (let i = 0; i < this.renderTargetsHorizontal.length; i++) this.renderTargetsHorizontal[i].dispose();
    for (let t = 0; t < this.renderTargetsVertical.length; t++) this.renderTargetsVertical[t].dispose();
    this.renderTargetBright.dispose();
    for (let t = 0; t < this.separableBlurMaterials.length; t++) this.separableBlurMaterials[t].dispose();
    this.compositeMaterial.dispose(), this.blendMaterial.dispose(), this.basic.dispose(), this.fsQuad.dispose();
  }
  setSize(width, height) {
    let resx = Math.round(width / 2), resy = Math.round(height / 2);
    this.renderTargetBright.setSize(resx, resy);
    for (let i = 0; i < this.nMips; i++) this.renderTargetsHorizontal[i].setSize(resx, resy), this.renderTargetsVertical[i].setSize(resx, resy), this.separableBlurMaterials[i].uniforms.invSize.value = new Vector22(1 / resx, 1 / resy), resx = Math.round(resx / 2), resy = Math.round(resy / 2);
  }
  render(renderer2, o, readBuffer, a, maskActive) {
    renderer2.getClearColor(this._oldClearColor), this.oldClearAlpha = renderer2.getClearAlpha();
    let oldAutoClear = renderer2.autoClear;
    renderer2.autoClear = false, renderer2.setClearColor(this.clearColor, 0), maskActive && renderer2.state.buffers.stencil.setTest(false), this.renderToScreen && (this.fsQuad.material = this.basic, this.basic.map = readBuffer.texture, renderer2.setRenderTarget(null), renderer2.clear(), this.fsQuad.render(renderer2)), this.highPassUniforms.tDiffuse.value = readBuffer.texture, this.highPassUniforms.luminosityThreshold.value = this.threshold, this.fsQuad.material = this.materialHighPassFilter, renderer2.setRenderTarget(this.renderTargetBright), renderer2.clear(), this.fsQuad.render(renderer2);
    let inputRenderTarget = this.renderTargetBright;
    for (let i = 0; i < this.nMips; i++) this.fsQuad.material = this.separableBlurMaterials[i], this.separableBlurMaterials[i].uniforms.colorTexture.value = inputRenderTarget.texture, this.separableBlurMaterials[i].uniforms.direction.value = _UnrealBloomPass.BlurDirectionX, renderer2.setRenderTarget(this.renderTargetsHorizontal[i]), renderer2.clear(), this.fsQuad.render(renderer2), this.separableBlurMaterials[i].uniforms.colorTexture.value = this.renderTargetsHorizontal[i].texture, this.separableBlurMaterials[i].uniforms.direction.value = _UnrealBloomPass.BlurDirectionY, renderer2.setRenderTarget(this.renderTargetsVertical[i]), renderer2.clear(), this.fsQuad.render(renderer2), inputRenderTarget = this.renderTargetsVertical[i];
    this.fsQuad.material = this.compositeMaterial, this.compositeMaterial.uniforms.bloomStrength.value = this.strength, this.compositeMaterial.uniforms.bloomRadius.value = this.radius, this.compositeMaterial.uniforms.bloomTintColors.value = this.bloomTintColors, renderer2.setRenderTarget(this.renderTargetsHorizontal[0]), renderer2.clear(), this.fsQuad.render(renderer2), this.fsQuad.material = this.blendMaterial, this.copyUniforms.tDiffuse.value = this.renderTargetsHorizontal[0].texture, maskActive && renderer2.state.buffers.stencil.setTest(true), this.renderToScreen ? (renderer2.setRenderTarget(null), this.fsQuad.render(renderer2)) : (renderer2.setRenderTarget(readBuffer), this.fsQuad.render(renderer2)), renderer2.setClearColor(this._oldClearColor, this.oldClearAlpha), renderer2.autoClear = oldAutoClear;
  }
  getSeperableBlurMaterial(kernelRadius) {
    let coefficients = [];
    for (let i = 0; i < kernelRadius; i++) coefficients.push(0.39894 * Math.exp(-0.5 * i * i / (kernelRadius * kernelRadius)) / kernelRadius);
    return new ShaderMaterial2({
      defines: { KERNEL_RADIUS: kernelRadius },
      uniforms: {
        colorTexture: { value: null },
        invSize: { value: new Vector22(0.5, 0.5) },
        direction: { value: new Vector22(0.5, 0.5) },
        gaussianCoefficients: { value: coefficients }
      },
      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
      fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`
    });
  }
  getCompositeMaterial(nMips) {
    return new ShaderMaterial2({
      defines: { NUM_MIPS: nMips },
      uniforms: {
        blurTexture1: { value: null },
        blurTexture2: { value: null },
        blurTexture3: { value: null },
        blurTexture4: { value: null },
        blurTexture5: { value: null },
        bloomStrength: { value: 1 },
        bloomFactors: { value: null },
        bloomTintColors: { value: null },
        bloomRadius: { value: 0 }
      },
      vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
      fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`
    });
  }
};
UnrealBloomPass.BlurDirectionX = new Vector22(1, 0), UnrealBloomPass.BlurDirectionY = new Vector22(0, 1);
import { AddEquation, Color as Ln, CustomBlending as Tn, DataTexture as Sn, DepthTexture as Gn, DepthStencilFormat as Rn, DstAlphaFactor, DstColorFactor, HalfFloatType as HalfFloatType3, MeshNormalMaterial as On, NearestFilter, NoBlending as NoBlending2, RepeatWrapping as RepeatWrapping2, RGBAFormat as Un, ShaderMaterial as ShaderMaterial3, UniformsUtils as UniformsUtils4, UnsignedByteType as Yn, UnsignedInt248Type as Xn, WebGLRenderTarget as WebGLRenderTarget3, ZeroFactor } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import { DataTexture, Matrix4, RepeatWrapping, Vector2 as Vector23, Vector3 as Vector32 } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var GTAOShader = {
  name: "GTAOShader",
  defines: {
    PERSPECTIVE_CAMERA: 1,
    SAMPLES: 16,
    NORMAL_VECTOR_TYPE: 1,
    DEPTH_SWIZZLING: "x",
    SCREEN_SPACE_RADIUS: 0,
    SCREEN_SPACE_RADIUS_SCALE: 100,
    SCENE_CLIP_BOX: 0
  },
  uniforms: {
    tNormal: { value: null },
    tDepth: { value: null },
    tNoise: { value: null },
    resolution: { value: new Vector23() },
    cameraNear: { value: null },
    cameraFar: { value: null },
    cameraProjectionMatrix: { value: new Matrix4() },
    cameraProjectionMatrixInverse: { value: new Matrix4() },
    cameraWorldMatrix: { value: new Matrix4() },
    radius: { value: 0.25 },
    distanceExponent: { value: 1 },
    thickness: { value: 1 },
    distanceFallOff: { value: 1 },
    scale: { value: 1 },
    sceneBoxMin: { value: new Vector32(-1, -1, -1) },
    sceneBoxMax: { value: new Vector32(1, 1, 1) }
  },
  vertexShader: `

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,
  fragmentShader: `
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;		
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif
		
		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {  
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {   
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}
		
		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif
			
			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0, totalWeight = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {
				
				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w); 
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));
				
				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));
				
				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);	

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}		

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);		
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`
}, GTAODepthShader = {
		  name: "GTAODepthShader",
		  defines: { PERSPECTIVE_CAMERA: 1 },
		  uniforms: { tDepth: { value: null }, cameraNear: { value: null }, cameraFar: { value: null } },
		  vertexShader: `
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,
		  fragmentShader: `
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`
		}, GTAOBlendShader = {
		  name: "GTAOBlendShader",
		  uniforms: { tDiffuse: { value: null }, intensity: { value: 1 } },
		  vertexShader: `
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,
		  fragmentShader: `
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`
		};
function generateMagicSquareNoise(size = 5) {
  let noiseSize = Math.floor(size) % 2 === 0 ? Math.floor(size) + 1 : Math.floor(size), magicSquare = generateMagicSquare(noiseSize), noiseSquareSize = magicSquare.length, data = new Uint8Array(noiseSquareSize * 4);
  for (let inx = 0; inx < noiseSquareSize; ++inx) {
    let iAng = magicSquare[inx], angle = 2 * Math.PI * iAng / noiseSquareSize, randomVec = new Vector32(Math.cos(angle), Math.sin(angle), 0).normalize();
    data[inx * 4] = (randomVec.x * 0.5 + 0.5) * 255, data[inx * 4 + 1] = (randomVec.y * 0.5 + 0.5) * 255, data[inx * 4 + 2] = 127, data[inx * 4 + 3] = 255;
  }
  let noiseTexture = new DataTexture(data, noiseSize, noiseSize);
  return noiseTexture.wrapS = RepeatWrapping, noiseTexture.wrapT = RepeatWrapping, noiseTexture.needsUpdate = true, noiseTexture;
}
function generateMagicSquare(size) {
  let noiseSize = Math.floor(size) % 2 === 0 ? Math.floor(size) + 1 : Math.floor(size), noiseSquareSize = noiseSize * noiseSize, magicSquare = Array(noiseSquareSize).fill(0), i = Math.floor(noiseSize / 2), j2 = noiseSize - 1;
  for (let num = 1; num <= noiseSquareSize; ) {
    if (i === -1 && j2 === noiseSize ? (j2 = noiseSize - 2, i = 0) : (j2 === noiseSize && (j2 = 0), i < 0 && (i = noiseSize - 1)), magicSquare[i * noiseSize + j2] !== 0) {
      j2 -= 2, i++;
      continue;
    } else magicSquare[i * noiseSize + j2] = num++;
    j2++, i--;
  }
  return magicSquare;
}
import { Matrix4 as Matrix42, Vector2 as Vector24, Vector3 as Vector33 } from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var PoissonDenoiseShader = {
  name: "PoissonDenoiseShader",
  defines: {
    SAMPLES: 16,
    SAMPLE_VECTORS: generatePdSamplePointInitializer(16, 2, 1),
    NORMAL_VECTOR_TYPE: 1,
    DEPTH_VALUE_SOURCE: 0
  },
  uniforms: {
    tDiffuse: { value: null },
    tNormal: { value: null },
    tDepth: { value: null },
    tNoise: { value: null },
    resolution: { value: new Vector24() },
    cameraProjectionMatrixInverse: { value: new Matrix42() },
    lumaPhi: { value: 5 },
    depthPhi: { value: 5 },
    normalPhi: { value: 5 },
    radius: { value: 4 },
    index: { value: 0 }
  },
  vertexShader: `

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,
  fragmentShader: `

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;
		
		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}
		
		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1    
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1    
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);
			
			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;
		
			denoised += w * neighborColor;
			totalWeight += w;
		}
		
		void main() {
			float depth = getDepth(vUv.xy);	
			vec3 viewNormal = getViewNormal(vUv);	
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);
		
			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}
		
			if (totalWeight > 0.) { 
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`
};
function generatePdSamplePointInitializer(samples, rings, radiusExponent) {
  let poissonDisk = generateDenoiseSamples(samples, rings, radiusExponent), glslCode = "vec3[SAMPLES](";
  for (let i = 0; i < samples; i++) {
    let sample = poissonDisk[i];
    glslCode += `vec3(${sample.x}, ${sample.y}, ${sample.z})${i < samples - 1 ? "," : ")"}`;
  }
  return glslCode;
}
function generateDenoiseSamples(numSamples, numRings, radiusExponent) {
  let samples = [];
  for (let i = 0; i < numSamples; i++) {
    let angle = 2 * Math.PI * numRings * i / numSamples, radius = Math.pow(i / (numSamples - 1), radiusExponent);
    samples.push(new Vector33(Math.cos(angle), Math.sin(angle), radius));
  }
  return samples;
}
var SimplexNoise = class {
  constructor(r = Math) {
    this.grad3 = [
      [1, 1, 0],
      [-1, 1, 0],
      [1, -1, 0],
      [-1, -1, 0],
      [1, 0, 1],
      [-1, 0, 1],
      [1, 0, -1],
      [-1, 0, -1],
      [0, 1, 1],
      [0, -1, 1],
      [0, 1, -1],
      [0, -1, -1]
    ], this.grad4 = [
      [0, 1, 1, 1],
      [0, 1, 1, -1],
      [0, 1, -1, 1],
      [0, 1, -1, -1],
      [0, -1, 1, 1],
      [0, -1, 1, -1],
      [0, -1, -1, 1],
      [0, -1, -1, -1],
      [1, 0, 1, 1],
      [1, 0, 1, -1],
      [1, 0, -1, 1],
      [1, 0, -1, -1],
      [-1, 0, 1, 1],
      [-1, 0, 1, -1],
      [-1, 0, -1, 1],
      [-1, 0, -1, -1],
      [1, 1, 0, 1],
      [1, 1, 0, -1],
      [1, -1, 0, 1],
      [1, -1, 0, -1],
      [-1, 1, 0, 1],
      [-1, 1, 0, -1],
      [-1, -1, 0, 1],
      [-1, -1, 0, -1],
      [1, 1, 1, 0],
      [1, 1, -1, 0],
      [1, -1, 1, 0],
      [1, -1, -1, 0],
      [-1, 1, 1, 0],
      [-1, 1, -1, 0],
      [-1, -1, 1, 0],
      [-1, -1, -1, 0]
    ], this.p = [];
    for (let i = 0; i < 256; i++) this.p[i] = Math.floor(r.random() * 256);
    this.perm = [];
    for (let t = 0; t < 512; t++) this.perm[t] = this.p[t & 255];
    this.simplex = [
      [0, 1, 2, 3],
      [0, 1, 3, 2],
      [0, 0, 0, 0],
      [0, 2, 3, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 2, 3, 0],
      [0, 2, 1, 3],
      [0, 0, 0, 0],
      [0, 3, 1, 2],
      [0, 3, 2, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 3, 2, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [1, 2, 0, 3],
      [0, 0, 0, 0],
      [1, 3, 0, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [2, 3, 0, 1],
      [2, 3, 1, 0],
      [1, 0, 2, 3],
      [1, 0, 3, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [2, 0, 3, 1],
      [0, 0, 0, 0],
      [2, 1, 3, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [2, 0, 1, 3],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [3, 0, 1, 2],
      [3, 0, 2, 1],
      [0, 0, 0, 0],
      [3, 1, 2, 0],
      [2, 1, 0, 3],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [3, 1, 0, 2],
      [0, 0, 0, 0],
      [3, 2, 0, 1],
      [3, 2, 1, 0]
    ];
  }
  dot(g, x, y) {
    return g[0] * x + g[1] * y;
  }
  dot3(g, x, y, z) {
    return g[0] * x + g[1] * y + g[2] * z;
  }
  dot4(g, x, y, z, w) {
    return g[0] * x + g[1] * y + g[2] * z + g[3] * w;
  }
  noise(xin, yin) {
    let n0, n1, n2, F2 = 0.5 * (Math.sqrt(3) - 1), s = (xin + yin) * F2, n = Math.floor(xin + s), j2 = Math.floor(yin + s), G2 = (3 - Math.sqrt(3)) / 6, t = (n + j2) * G2, X0 = n - t, Y0 = j2 - t, x0 = xin - X0, y0 = yin - Y0, i1, j1;
    x0 > y0 ? (i1 = 1, j1 = 0) : (i1 = 0, j1 = 1);
    let x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2, ii = n & 255, jj = j2 & 255, gi0 = this.perm[ii + this.perm[jj]] % 12, gi1 = this.perm[ii + i1 + this.perm[jj + j1]] % 12, gi2 = this.perm[ii + 1 + this.perm[jj + 1]] % 12, t0 = 0.5 - x0 * x0 - y0 * y0;
    t0 < 0 ? n0 = 0 : (t0 *= t0, n0 = t0 * t0 * this.dot(this.grad3[gi0], x0, y0));
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    t1 < 0 ? n1 = 0 : (t1 *= t1, n1 = t1 * t1 * this.dot(this.grad3[gi1], x1, y1));
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    return t2 < 0 ? n2 = 0 : (t2 *= t2, n2 = t2 * t2 * this.dot(this.grad3[gi2], x2, y2)), 70 * (n0 + n1 + n2);
  }
  noise3d(xin, yin, zin) {
    let n0, n1, n2, n3, s = (xin + yin + zin) * 0.3333333333333333, i = Math.floor(xin + s), j2 = Math.floor(yin + s), u = Math.floor(zin + s), G3 = 1 / 6, t = (i + j2 + u) * G3, X0 = i - t, Y0 = j2 - t, Z0 = u - t, x0 = xin - X0, y0 = yin - Y0, z0 = zin - Z0, i1, j1, k1, i2, j22, k2;
    x0 >= y0 ? y0 >= z0 ? (i1 = 1, j1 = 0, k1 = 0, i2 = 1, j22 = 1, k2 = 0) : x0 >= z0 ? (i1 = 1, j1 = 0, k1 = 0, i2 = 1, j22 = 0, k2 = 1) : (i1 = 0, j1 = 0, k1 = 1, i2 = 1, j22 = 0, k2 = 1) : y0 < z0 ? (i1 = 0, j1 = 0, k1 = 1, i2 = 0, j22 = 1, k2 = 1) : x0 < z0 ? (i1 = 0, j1 = 1, k1 = 0, i2 = 0, j22 = 1, k2 = 1) : (i1 = 0, j1 = 1, k1 = 0, i2 = 1, j22 = 1, k2 = 0);
    let x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j22 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3, ii = i & 255, jj = j2 & 255, kk = u & 255, gi0 = this.perm[ii + this.perm[jj + this.perm[kk]]] % 12, gi1 = this.perm[ii + i1 + this.perm[jj + j1 + this.perm[kk + k1]]] % 12, gi2 = this.perm[ii + i2 + this.perm[jj + j22 + this.perm[kk + k2]]] % 12, gi3 = this.perm[ii + 1 + this.perm[jj + 1 + this.perm[kk + 1]]] % 12, t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    t0 < 0 ? n0 = 0 : (t0 *= t0, n0 = t0 * t0 * this.dot3(this.grad3[gi0], x0, y0, z0));
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    t1 < 0 ? n1 = 0 : (t1 *= t1, n1 = t1 * t1 * this.dot3(this.grad3[gi1], x1, y1, z1));
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    t2 < 0 ? n2 = 0 : (t2 *= t2, n2 = t2 * t2 * this.dot3(this.grad3[gi2], x2, y2, z2));
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    return t3 < 0 ? n3 = 0 : (t3 *= t3, n3 = t3 * t3 * this.dot3(this.grad3[gi3], x3, y3, z3)), 32 * (n0 + n1 + n2 + n3);
  }
  noise4d(e, t, o, A) {
    let grad4 = this.grad4, simplex = this.simplex, perm = this.perm, F4 = (Math.sqrt(5) - 1) / 4, G4 = (5 - Math.sqrt(5)) / 20, n0, n1, n2, n3, n4, s = (e + t + o + A) * F4, i = Math.floor(e + s), j2 = Math.floor(t + s), h = Math.floor(o + s), l = Math.floor(A + s), B = (i + j2 + h + l) * G4, X0 = i - B, Y0 = j2 - B, Z0 = h - B, W0 = l - B, x0 = e - X0, y0 = t - Y0, z0 = o - Z0, w0 = A - W0, c1 = x0 > y0 ? 32 : 0, c2 = x0 > z0 ? 16 : 0, c3 = y0 > z0 ? 8 : 0, c4 = x0 > w0 ? 4 : 0, c5 = y0 > w0 ? 2 : 0, c6 = z0 > w0 ? 1 : 0, c7 = c1 + c2 + c3 + c4 + c5 + c6, i1 = simplex[c7][0] >= 3 ? 1 : 0, j1 = simplex[c7][1] >= 3 ? 1 : 0, k1 = simplex[c7][2] >= 3 ? 1 : 0, l1 = simplex[c7][3] >= 3 ? 1 : 0, i2 = simplex[c7][0] >= 2 ? 1 : 0, j22 = simplex[c7][1] >= 2 ? 1 : 0, k2 = simplex[c7][2] >= 2 ? 1 : 0, l2 = simplex[c7][3] >= 2 ? 1 : 0, i3 = simplex[c7][0] >= 1 ? 1 : 0, j3 = simplex[c7][1] >= 1 ? 1 : 0, k3 = simplex[c7][2] >= 1 ? 1 : 0, l3 = simplex[c7][3] >= 1 ? 1 : 0, x1 = x0 - i1 + G4, y1 = y0 - j1 + G4, z1 = z0 - k1 + G4, w1 = w0 - l1 + G4, x2 = x0 - i2 + 2 * G4, y2 = y0 - j22 + 2 * G4, z2 = z0 - k2 + 2 * G4, w2 = w0 - l2 + 2 * G4, x3 = x0 - i3 + 3 * G4, y3 = y0 - j3 + 3 * G4, z3 = z0 - k3 + 3 * G4, w3 = w0 - l3 + 3 * G4, x4 = x0 - 1 + 4 * G4, y4 = y0 - 1 + 4 * G4, z4 = z0 - 1 + 4 * G4, w4 = w0 - 1 + 4 * G4, ii = i & 255, jj = j2 & 255, kk = h & 255, ll2 = l & 255, gi0 = perm[ii + perm[jj + perm[kk + perm[ll2]]]] % 32, gi1 = perm[ii + i1 + perm[jj + j1 + perm[kk + k1 + perm[ll2 + l1]]]] % 32, gi2 = perm[ii + i2 + perm[jj + j22 + perm[kk + k2 + perm[ll2 + l2]]]] % 32, gi3 = perm[ii + i3 + perm[jj + j3 + perm[kk + k3 + perm[ll2 + l3]]]] % 32, gi4 = perm[ii + 1 + perm[jj + 1 + perm[kk + 1 + perm[ll2 + 1]]]] % 32, t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0 - w0 * w0;
    t0 < 0 ? n0 = 0 : (t0 *= t0, n0 = t0 * t0 * this.dot4(grad4[gi0], x0, y0, z0, w0));
    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1 - w1 * w1;
    t1 < 0 ? n1 = 0 : (t1 *= t1, n1 = t1 * t1 * this.dot4(grad4[gi1], x1, y1, z1, w1));
    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2 - w2 * w2;
    t2 < 0 ? n2 = 0 : (t2 *= t2, n2 = t2 * t2 * this.dot4(grad4[gi2], x2, y2, z2, w2));
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3 - w3 * w3;
    t3 < 0 ? n3 = 0 : (t3 *= t3, n3 = t3 * t3 * this.dot4(grad4[gi3], x3, y3, z3, w3));
    let t4 = 0.6 - x4 * x4 - y4 * y4 - z4 * z4 - w4 * w4;
    return t4 < 0 ? n4 = 0 : (t4 *= t4, n4 = t4 * t4 * this.dot4(grad4[gi4], x4, y4, z4, w4)), 27 * (n0 + n1 + n2 + n3 + n4);
  }
}, GTAOPass = class _GTAOPass extends Pass {
  constructor(scene, camera2, width, height, parameters, aoParameters, pdParameters) {
    super(), this.width = width !== void 0 ? width : 512, this.height = height !== void 0 ? height : 512, this.clear = true, this.camera = camera2, this.scene = scene, this.output = 0, this._renderGBuffer = true, this._visibilityCache = /* @__PURE__ */ new Map(), this.blendIntensity = 1, this.pdRings = 2, this.pdRadiusExponent = 2, this.pdSamples = 16, this.gtaoNoiseTexture = generateMagicSquareNoise(), this.pdNoiseTexture = this.generateNoise(), this.gtaoRenderTarget = new WebGLRenderTarget3(this.width, this.height, { type: HalfFloatType3 }), this.pdRenderTarget = this.gtaoRenderTarget.clone(), this.gtaoMaterial = new ShaderMaterial3({
      defines: Object.assign({}, GTAOShader.defines),
      uniforms: UniformsUtils4.clone(GTAOShader.uniforms),
      vertexShader: GTAOShader.vertexShader,
      fragmentShader: GTAOShader.fragmentShader,
      blending: NoBlending2,
      depthTest: false,
      depthWrite: false
    }), this.gtaoMaterial.definesPERSPECTIVE_CAMERA = this.camera.isPerspectiveCamera ? 1 : 0, this.gtaoMaterial.uniforms.tNoise.value = this.gtaoNoiseTexture, this.gtaoMaterial.uniforms.resolution.value.set(this.width, this.height), this.gtaoMaterial.uniforms.cameraNear.value = this.camera.near, this.gtaoMaterial.uniforms.cameraFar.value = this.camera.far, this.normalMaterial = new On(), this.normalMaterial.blending = NoBlending2, this.pdMaterial = new ShaderMaterial3({
      defines: Object.assign({}, PoissonDenoiseShader.defines),
      uniforms: UniformsUtils4.clone(PoissonDenoiseShader.uniforms),
      vertexShader: PoissonDenoiseShader.vertexShader,
      fragmentShader: PoissonDenoiseShader.fragmentShader,
      depthTest: false,
      depthWrite: false
    }), this.pdMaterial.uniforms.tDiffuse.value = this.gtaoRenderTarget.texture, this.pdMaterial.uniforms.tNoise.value = this.pdNoiseTexture, this.pdMaterial.uniforms.resolution.value.set(this.width, this.height), this.pdMaterial.uniforms.lumaPhi.value = 10, this.pdMaterial.uniforms.depthPhi.value = 2, this.pdMaterial.uniforms.normalPhi.value = 3, this.pdMaterial.uniforms.radius.value = 8, this.depthRenderMaterial = new ShaderMaterial3({
      defines: Object.assign({}, GTAODepthShader.defines),
      uniforms: UniformsUtils4.clone(GTAODepthShader.uniforms),
      vertexShader: GTAODepthShader.vertexShader,
      fragmentShader: GTAODepthShader.fragmentShader,
      blending: NoBlending2
    }), this.depthRenderMaterial.uniforms.cameraNear.value = this.camera.near, this.depthRenderMaterial.uniforms.cameraFar.value = this.camera.far, this.copyMaterial = new ShaderMaterial3({
      uniforms: UniformsUtils4.clone(CopyShader.uniforms),
      vertexShader: CopyShader.vertexShader,
      fragmentShader: CopyShader.fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blendSrc: DstColorFactor,
      blendDst: ZeroFactor,
      blendEquation: AddEquation,
      blendSrcAlpha: DstAlphaFactor,
      blendDstAlpha: ZeroFactor,
      blendEquationAlpha: AddEquation
    }), this.blendMaterial = new ShaderMaterial3({
      uniforms: UniformsUtils4.clone(GTAOBlendShader.uniforms),
      vertexShader: GTAOBlendShader.vertexShader,
      fragmentShader: GTAOBlendShader.fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: Tn,
      blendSrc: DstColorFactor,
      blendDst: ZeroFactor,
      blendEquation: AddEquation,
      blendSrcAlpha: DstAlphaFactor,
      blendDstAlpha: ZeroFactor,
      blendEquationAlpha: AddEquation
    }), this.fsQuad = new FullScreenQuad(null), this.originalClearColor = new Ln(), this.setGBuffer(parameters ? parameters.depthTexture : void 0, parameters ? parameters.normalTexture : void 0), aoParameters !== void 0 && this.updateGtaoMaterial(aoParameters), pdParameters !== void 0 && this.updatePdMaterial(pdParameters);
  }
  dispose() {
    this.gtaoNoiseTexture.dispose(), this.pdNoiseTexture.dispose(), this.normalRenderTarget.dispose(), this.gtaoRenderTarget.dispose(), this.pdRenderTarget.dispose(), this.normalMaterial.dispose(), this.pdMaterial.dispose(), this.copyMaterial.dispose(), this.depthRenderMaterial.dispose(), this.fsQuad.dispose();
  }
  setGBuffer(depthTexture, normalTexture) {
    depthTexture !== void 0 ? (this.depthTexture = depthTexture, this.normalTexture = normalTexture, this._renderGBuffer = false) : (this.depthTexture = new Gn(), this.depthTexture.format = Rn, this.depthTexture.type = Xn, this.normalRenderTarget = new WebGLRenderTarget3(this.width, this.height, {
      minFilter: NearestFilter,
      magFilter: NearestFilter,
      type: HalfFloatType3,
      depthTexture: this.depthTexture
    }), this.normalTexture = this.normalRenderTarget.texture, this._renderGBuffer = true);
    let normalVectorType = this.normalTexture ? 1 : 0, depthValueSource = this.depthTexture === this.normalTexture ? "w" : "x";
    this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE = normalVectorType, this.gtaoMaterial.defines.DEPTH_SWIZZLING = depthValueSource, this.gtaoMaterial.uniforms.tNormal.value = this.normalTexture, this.gtaoMaterial.uniforms.tDepth.value = this.depthTexture, this.pdMaterial.defines.NORMAL_VECTOR_TYPE = normalVectorType, this.pdMaterial.defines.DEPTH_SWIZZLING = depthValueSource, this.pdMaterial.uniforms.tNormal.value = this.normalTexture, this.pdMaterial.uniforms.tDepth.value = this.depthTexture, this.depthRenderMaterial.uniforms.tDepth.value = this.normalRenderTarget.depthTexture;
  }
  setSceneClipBox(box) {
    box ? (this.gtaoMaterial.needsUpdate = this.gtaoMaterial.defines.SCENE_CLIP_BOX !== 1, this.gtaoMaterial.defines.SCENE_CLIP_BOX = 1, this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(box.min), this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(box.max)) : (this.gtaoMaterial.needsUpdate = this.gtaoMaterial.defines.SCENE_CLIP_BOX === 0, this.gtaoMaterial.defines.SCENE_CLIP_BOX = 0);
  }
  updateGtaoMaterial(parameters) {
    parameters.radius !== void 0 && (this.gtaoMaterial.uniforms.radius.value = parameters.radius), parameters.distanceExponent !== void 0 && (this.gtaoMaterial.uniforms.distanceExponent.value = parameters.distanceExponent), parameters.thickness !== void 0 && (this.gtaoMaterial.uniforms.thickness.value = parameters.thickness), parameters.distanceFallOff !== void 0 && (this.gtaoMaterial.uniforms.distanceFallOff.value = parameters.distanceFallOff, this.gtaoMaterial.needsUpdate = true), parameters.scale !== void 0 && (this.gtaoMaterial.uniforms.scale.value = parameters.scale), parameters.samples !== void 0 && parameters.samples !== this.gtaoMaterial.defines.SAMPLES && (this.gtaoMaterial.defines.SAMPLES = parameters.samples, this.gtaoMaterial.needsUpdate = true), parameters.screenSpaceRadius !== void 0 && (parameters.screenSpaceRadius ? 1 : 0) !== this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS && (this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS = parameters.screenSpaceRadius ? 1 : 0, this.gtaoMaterial.needsUpdate = true);
  }
  updatePdMaterial(parameters) {
    let updateShader = false;
    parameters.lumaPhi !== void 0 && (this.pdMaterial.uniforms.lumaPhi.value = parameters.lumaPhi), parameters.depthPhi !== void 0 && (this.pdMaterial.uniforms.depthPhi.value = parameters.depthPhi), parameters.normalPhi !== void 0 && (this.pdMaterial.uniforms.normalPhi.value = parameters.normalPhi), parameters.radius !== void 0 && parameters.radius !== this.radius && (this.pdMaterial.uniforms.radius.value = parameters.radius), parameters.radiusExponent !== void 0 && parameters.radiusExponent !== this.pdRadiusExponent && (this.pdRadiusExponent = parameters.radiusExponent, updateShader = true), parameters.rings !== void 0 && parameters.rings !== this.pdRings && (this.pdRings = parameters.rings, updateShader = true), parameters.samples !== void 0 && parameters.samples !== this.pdSamples && (this.pdSamples = parameters.samples, updateShader = true), updateShader && (this.pdMaterial.defines.SAMPLES = this.pdSamples, this.pdMaterial.defines.SAMPLE_VECTORS = generatePdSamplePointInitializer(this.pdSamples, this.pdRings, this.pdRadiusExponent), this.pdMaterial.needsUpdate = true);
  }
  render(renderer2, writeBuffer, readBuffer) {
    switch (this._renderGBuffer && (this.overrideVisibility(), this.renderOverride(renderer2, this.normalMaterial, this.normalRenderTarget, 7829503, 1), this.restoreVisibility()), this.gtaoMaterial.uniforms.cameraNear.value = this.camera.near, this.gtaoMaterial.uniforms.cameraFar.value = this.camera.far, this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix), this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse), this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld), this.renderPass(renderer2, this.gtaoMaterial, this.gtaoRenderTarget, 16777215, 1), this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse), this.renderPass(renderer2, this.pdMaterial, this.pdRenderTarget, 16777215, 1), this.output) {
      case _GTAOPass.OUTPUT.Diffuse:
        this.copyMaterial.uniforms.tDiffuse.value = readBuffer.texture, this.copyMaterial.blending = NoBlending2, this.renderPass(renderer2, this.copyMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      case _GTAOPass.OUTPUT.AO:
        this.copyMaterial.uniforms.tDiffuse.value = this.gtaoRenderTarget.texture, this.copyMaterial.blending = NoBlending2, this.renderPass(renderer2, this.copyMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      case _GTAOPass.OUTPUT.Denoise:
        this.copyMaterial.uniforms.tDiffuse.value = this.pdRenderTarget.texture, this.copyMaterial.blending = NoBlending2, this.renderPass(renderer2, this.copyMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      case _GTAOPass.OUTPUT.Depth:
        this.depthRenderMaterial.uniforms.cameraNear.value = this.camera.near, this.depthRenderMaterial.uniforms.cameraFar.value = this.camera.far, this.renderPass(renderer2, this.depthRenderMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      case _GTAOPass.OUTPUT.Normal:
        this.copyMaterial.uniforms.tDiffuse.value = this.normalRenderTarget.texture, this.copyMaterial.blending = NoBlending2, this.renderPass(renderer2, this.copyMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      case _GTAOPass.OUTPUT.Default:
        this.copyMaterial.uniforms.tDiffuse.value = readBuffer.texture, this.copyMaterial.blending = NoBlending2, this.renderPass(renderer2, this.copyMaterial, this.renderToScreen ? null : writeBuffer), this.blendMaterial.uniforms.intensity.value = this.blendIntensity, this.blendMaterial.uniforms.tDiffuse.value = this.pdRenderTarget.texture, this.renderPass(renderer2, this.blendMaterial, this.renderToScreen ? null : writeBuffer);
        break;
      default:
        console.warn("THREE.GTAOPass: Unknown output type.");
    }
  }
  renderPass(renderer2, passMaterial, renderTarget, clearColor, clearAlpha) {
    renderer2.getClearColor(this.originalClearColor);
    let originalClearAlpha = renderer2.getClearAlpha(), originalAutoClear = renderer2.autoClear;
    renderer2.setRenderTarget(renderTarget), renderer2.autoClear = false, clearColor != null && (renderer2.setClearColor(clearColor), renderer2.setClearAlpha(clearAlpha || 0), renderer2.clear()), this.fsQuad.material = passMaterial, this.fsQuad.render(renderer2), renderer2.autoClear = originalAutoClear, renderer2.setClearColor(this.originalClearColor), renderer2.setClearAlpha(originalClearAlpha);
  }
  renderOverride(renderer2, overrideMaterial, renderTarget, clearColor, clearAlpha) {
    renderer2.getClearColor(this.originalClearColor);
    let originalClearAlpha = renderer2.getClearAlpha(), originalAutoClear = renderer2.autoClear;
    renderer2.setRenderTarget(renderTarget), renderer2.autoClear = false, clearColor = overrideMaterial.clearColor || clearColor, clearAlpha = overrideMaterial.clearAlpha || clearAlpha, clearColor != null && (renderer2.setClearColor(clearColor), renderer2.setClearAlpha(clearAlpha || 0), renderer2.clear()), this.scene.overrideMaterial = overrideMaterial, renderer2.render(this.scene, this.camera), this.scene.overrideMaterial = null, renderer2.autoClear = originalAutoClear, renderer2.setClearColor(this.originalClearColor), renderer2.setClearAlpha(originalClearAlpha);
  }
  setSize(width, height) {
    this.width = width, this.height = height, this.gtaoRenderTarget.setSize(width, height), this.normalRenderTarget.setSize(width, height), this.pdRenderTarget.setSize(width, height), this.gtaoMaterial.uniforms.resolution.value.set(width, height), this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix), this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse), this.pdMaterial.uniforms.resolution.value.set(width, height), this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse);
  }
  overrideVisibility() {
    let scene = this.scene, cache2 = this._visibilityCache;
    scene.traverse(function(object) {
      cache2.set(object, object.visible), (object.isPoints || object.isLine) && (object.visible = false);
    });
  }
  restoreVisibility() {
    let scene = this.scene, cache2 = this._visibilityCache;
    scene.traverse(function(object) {
      let visible = cache2.get(object);
      object.visible = visible;
    }), cache2.clear();
  }
  generateNoise(size = 64) {
    let simplex = new SimplexNoise(), arraySize = size * size * 4, data = new Uint8Array(arraySize);
    for (let r = 0; r < size; r++) for (let j2 = 0; j2 < size; j2++) {
      let x = r, y = j2;
      data[(r * size + j2) * 4] = (simplex.noise(x, y) * 0.5 + 0.5) * 255, data[(r * size + j2) * 4 + 1] = (simplex.noise(x + size, y) * 0.5 + 0.5) * 255, data[(r * size + j2) * 4 + 2] = (simplex.noise(x, y + size) * 0.5 + 0.5) * 255, data[(r * size + j2) * 4 + 3] = (simplex.noise(x + size, y + size) * 0.5 + 0.5) * 255;
    }
    let noiseTexture = new Sn(data, size, size, Un, Yn);
    return noiseTexture.wrapS = RepeatWrapping2, noiseTexture.wrapT = RepeatWrapping2, noiseTexture.needsUpdate = true, noiseTexture;
  }
};
GTAOPass.OUTPUT = { Default: 0, Diffuse: 1, Depth: 2, Normal: 3, AO: 4, Denoise: 5 };
var BUSINESSES = [
  {
    id: "restaurant",
    name: "Restaurant",
    tagline: "High ticket, high touch. Reputation is everything.",
    emoji: "\u{1F37D}\uFE0F",
    baseTicket: 18,
    cogsRate: 0.38,
    stockDays: 10,
    spoilRate: 0.06,
    capture: 0.5,
    wagePerStaff: 2600,
    custPerStaffPerDay: 25,
    baseCapacityPerDay: 70,
    productLineCost: 5e3,
    renovationCost: 15e3,
    rentMult: 1.15,
    accent: "#e05b4b",
    affinity: { locals: 1, commuters: 0.8, visitors: 1.3 },
    incomeElasticity: 0.85,
    loyaltyRampMonths: 4,
    loyaltyFloor: 0.35,
    peakMonth: 12,
    seasonalAmp: 0.1
  },
  {
    id: "convenience",
    name: "Convenience Store",
    tagline: "Thin margins, steady volume. Location is everything.",
    emoji: "\u{1F3EA}",
    baseTicket: 9.5,
    cogsRate: 0.62,
    stockDays: 30,
    spoilRate: 0.01,
    capture: 0.9,
    wagePerStaff: 2200,
    custPerStaffPerDay: 80,
    baseCapacityPerDay: 160,
    productLineCost: 3500,
    renovationCost: 1e4,
    rentMult: 1,
    accent: "#3d9be9",
    affinity: { locals: 1, commuters: 1.25, visitors: 0.7 },
    incomeElasticity: 0.2,
    loyaltyRampMonths: 1.2,
    loyaltyFloor: 0.8,
    peakMonth: 7,
    seasonalAmp: 0.06
  },
  {
    id: "coffee",
    name: "Coffee Shop",
    tagline: "Cheap to run, fickle crowd. Novelty is everything.",
    emoji: "\u2615",
    baseTicket: 7.5,
    cogsRate: 0.3,
    stockDays: 12,
    spoilRate: 0.04,
    capture: 0.65,
    wagePerStaff: 2300,
    custPerStaffPerDay: 60,
    baseCapacityPerDay: 90,
    productLineCost: 2500,
    renovationCost: 8e3,
    rentMult: 0.7,
    accent: "#b07d4f",
    affinity: { locals: 0.95, commuters: 1.35, visitors: 0.85 },
    incomeElasticity: 0.55,
    loyaltyRampMonths: 2.5,
    loyaltyFloor: 0.5,
    peakMonth: 1,
    seasonalAmp: 0.12
  },
  {
    id: "bakery",
    name: "Bakery",
    tagline: "Early mornings, loyal regulars. Consistency is everything.",
    emoji: "\u{1F950}",
    baseTicket: 7,
    cogsRate: 0.28,
    stockDays: 5,
    spoilRate: 0.1,
    capture: 0.65,
    wagePerStaff: 2250,
    custPerStaffPerDay: 45,
    baseCapacityPerDay: 110,
    productLineCost: 2e3,
    renovationCost: 7e3,
    rentMult: 0.75,
    accent: "#d9995b",
    affinity: { locals: 1.35, commuters: 1, visitors: 0.75 },
    incomeElasticity: 0.5,
    loyaltyRampMonths: 3,
    loyaltyFloor: 0.45,
    peakMonth: 12,
    seasonalAmp: 0.14
  },
  {
    id: "barber",
    name: "Barbershop",
    tagline: "Almost no goods cost \u2014 you sell skilled hours.",
    emoji: "\u{1F488}",
    baseTicket: 23,
    cogsRate: 0.08,
    stockDays: 3,
    spoilRate: 0,
    capture: 0.2,
    wagePerStaff: 2600,
    custPerStaffPerDay: 12,
    baseCapacityPerDay: 30,
    productLineCost: 3e3,
    renovationCost: 9e3,
    rentMult: 0.5,
    accent: "#7a5fc7",
    affinity: { locals: 1.4, commuters: 0.9, visitors: 0.4 },
    incomeElasticity: 0.9,
    loyaltyRampMonths: 7,
    loyaltyFloor: 0.2,
    peakMonth: 6,
    seasonalAmp: 0.08
  }
], LOCATIONS = [
  {
    id: "low",
    name: "Quiet Town",
    blurb: "Low population. Cheap rent, loyal locals, slow growth.",
    footTrafficPerDay: 55,
    rent: 1500,
    wageMult: 0.92,
    competitorPressure: 0.15,
    growthPerMonth: 4e-3,
    segmentMix: { locals: 0.75, commuters: 0.2, visitors: 0.05 },
    incomeIndex: 0.78,
    populationCap: 900
  },
  {
    id: "average",
    name: "Suburb",
    blurb: "Average density. Balanced rent and steady foot traffic.",
    footTrafficPerDay: 120,
    rent: 4400,
    wageMult: 1,
    competitorPressure: 0.5,
    growthPerMonth: 7e-3,
    segmentMix: { locals: 0.5, commuters: 0.4, visitors: 0.1 },
    incomeIndex: 1,
    populationCap: 2200
  },
  {
    id: "high",
    name: "Downtown",
    blurb: "High density. Brutal rent, huge crowds, fierce competition.",
    footTrafficPerDay: 260,
    rent: 9800,
    wageMult: 1.22,
    competitorPressure: 0.85,
    growthPerMonth: 0.01,
    segmentMix: { locals: 0.35, commuters: 0.45, visitors: 0.2 },
    incomeIndex: 1.38,
    populationCap: 5e3
  }
], SEGMENTS = [
  {
    id: "locals",
    name: "Locals",
    priceElasticity: 0.9,
    marketingResponse: 0.6,
    fatigueSensitivity: 1.3,
    loyaltyRate: 0.06
  },
  {
    id: "commuters",
    name: "Commuters",
    priceElasticity: 1.5,
    marketingResponse: 1,
    fatigueSensitivity: 0.8,
    loyaltyRate: 0.03
  },
  {
    id: "visitors",
    name: "Visitors",
    priceElasticity: 0.6,
    marketingResponse: 1.6,
    fatigueSensitivity: 0.2,
    loyaltyRate: 5e-3
  }
], PRICE_LEVELS = [
  { id: "budget", name: "Budget", mult: 0.75, hint: "-25% ticket" },
  { id: "value", name: "Value", mult: 0.9, hint: "-10% ticket" },
  { id: "standard", name: "Standard", mult: 1, hint: "baseline" },
  { id: "premium", name: "Premium", mult: 1.15, hint: "+15% ticket" },
  { id: "luxury", name: "Luxury", mult: 1.35, hint: "+35% ticket" }
], MARKETING_TIERS = [
  { id: "none", name: "None", cost: 0, boost: 0, desc: "Word of mouth only" },
  { id: "local", name: "Local Ads", cost: 800, boost: 0.15, desc: "+~15% demand" },
  {
    id: "campaign",
    name: "Big Campaign",
    cost: 3e3,
    boost: 0.35,
    desc: "+~35% demand, slows fatigue"
  }
], STARTING_CASH = 2e4, STARTING_RATE = 6, LOAN_CAP = 4e4, LOAN_STEP = 5e3, MAX_STORE_TIER = 3, MAX_PRODUCT_LINES = 5, BANKRUPTCY_FLOOR = -1e4, DEFAULT_MONTHS = 24, TAX_RATE = 0.21, LEASE_TERM = 12, STAFF_BONUS_PER_HEAD = 500, AP_CAP = 12, ACTIVITY_ENERGY_COST = 12, ENERGY_REGEN_PER_MONTH = 8, BURNOUT_THRESHOLD = 20, LOAN_AP = 2, ADS_AP = 2, MANAGER_WAGE_PREMIUM = 0.6, TIER_CAPACITY_MULT = [1, 1.4, 1.9];
function businessOf(id) {
  return BUSINESSES.find((b) => b.id === id);
}
function locationOf(id) {
  return LOCATIONS.find((l) => l.id === id);
}
function priceLevelOf(id) {
  return PRICE_LEVELS.find((p) => p.id === id);
}
// What the neighbourhood lets you charge. A haircut or a dinner tracks local
// income closely (high incomeElasticity); a packaged drink barely moves at all.
// This is why the same barbershop is a $18 cut in Quiet Town and a $31 cut downtown.
function localTicketMult(biz, loc) {
  return 1 + (loc.incomeIndex - 1) * biz.incomeElasticity;
}
// How much of your regular-customer conversion you are actually getting yet.
// A corner store earns a regular on the first visit; a barber earns one over
// months of the same hands doing the same cut. Somewhere with endless choice
// (downtown) stretches that out further, because people keep shopping around.
// Starts at the business's floor and climbs toward 1 the longer you trade.
function loyaltyRamp(biz, loc, monthsTrading) {
  let tau = biz.loyaltyRampMonths * (0.6 + loc.competitorPressure),
    ramp = 1 - Math.exp(-Math.max(0, monthsTrading) / tau);
  return biz.loyaltyFloor + (1 - biz.loyaltyFloor) * ramp;
}
// Months of trading before this pairing is pulling in ~85% of its regulars.
function rampMonthsFor(biz, loc) {
  let tau = biz.loyaltyRampMonths * (0.6 + loc.competitorPressure);
  return Math.max(1, Math.round(tau * 1.9));
}
var CAST = {
  manager: {
    id: "manager",
    name: "Sam",
    role: "your right hand",
    look: {
      skin: "#c68863",
      hair: "curly",
      hairColor: "#2b2320",
      clothes: "#4c6b4f",
      accessory: "apron"
    }
  },
  landlord: {
    id: "landlord",
    name: "Mrs. Okafor",
    role: "your landlord",
    look: {
      skin: "#8d5a3b",
      hair: "bun",
      hairColor: "#3d3d3d",
      clothes: "#7a4b5e",
      accessory: "brooch"
    }
  },
  banker: {
    id: "banker",
    name: "Mr. Grady",
    role: "your banker",
    look: {
      skin: "#e8b48c",
      hair: "short",
      hairColor: "#9a9a9a",
      clothes: "#33415c",
      accessory: "tie"
    }
  },
  supplier: {
    id: "supplier",
    name: "Tony",
    role: "supplier rep",
    look: {
      skin: "#d99a6c",
      hair: "cap",
      hairColor: "#684b32",
      clothes: "#8a6a3d",
      accessory: "clipboard"
    }
  },
  inspector: {
    id: "inspector",
    name: "Inspector Vega",
    role: "health & safety",
    look: {
      skin: "#b5754a",
      hair: "ponytail",
      hairColor: "#1f1a17",
      clothes: "#3f5570",
      accessory: "clipboard"
    }
  },
  regular: {
    id: "regular",
    name: "Miss June",
    role: "your most loyal regular",
    look: {
      skin: "#f0c8a0",
      hair: "bun",
      hairColor: "#dcdcdc",
      clothes: "#54497a",
      accessory: "glasses"
    }
  },
  accountant: {
    id: "accountant",
    name: "Priya",
    role: "your accountant",
    look: {
      skin: "#a86a3f",
      hair: "long",
      hairColor: "#241d1a",
      clothes: "#356b6e",
      accessory: "glasses"
    }
  },
  contractor: {
    id: "contractor",
    name: "Dee",
    role: "contractor",
    look: {
      skin: "#7c4a2d",
      hair: "short",
      hairColor: "#141210",
      clothes: "#b3833c",
      accessory: "hardhat"
    }
  },
  rival: {
    id: "rival",
    name: "Victor",
    role: "the competition",
    look: {
      skin: "#e3a875",
      hair: "short",
      hairColor: "#20242c",
      clothes: "#5a2f33",
      accessory: "tie"
    }
  },
  influencer: {
    id: "influencer",
    name: "Zoe",
    role: "local influencer",
    look: {
      skin: "#caa06e",
      hair: "long",
      hairColor: "#7a3b8f",
      clothes: "#c2588a",
      accessory: "phone"
    }
  },
  neighbor: {
    id: "neighbor",
    name: "Marcus",
    role: "runs the gym next door",
    look: { skin: "#6e4632", hair: "bald", hairColor: "#1a1a1a", clothes: "#356b6e" }
  }
}, OWNER_PRESETS = [
  {
    name: "Riley",
    look: {
      skin: "#f0c8a0",
      hair: "ponytail",
      hairColor: "#b8583a",
      clothes: "#4a6b9f",
      accessory: "apron"
    }
  },
  {
    name: "Andre",
    look: {
      skin: "#d99a6c",
      hair: "short",
      hairColor: "#241d1a",
      clothes: "#33415c",
      accessory: "apron"
    }
  },
  {
    name: "Imani",
    look: {
      skin: "#8d5a3b",
      hair: "curly",
      hairColor: "#141210",
      clothes: "#b3833c",
      accessory: "apron"
    }
  },
  {
    name: "Ken",
    look: {
      skin: "#e8b48c",
      hair: "short",
      hairColor: "#141210",
      clothes: "#4c6b4f",
      accessory: "apron"
    }
  },
  {
    name: "Malik",
    look: {
      skin: "#6e4632",
      hair: "short",
      hairColor: "#141210",
      clothes: "#c2703d",
      accessory: "apron"
    }
  }
];
function avatarLook(a) {
  return OWNER_PRESETS[Math.max(0, a.skin) % OWNER_PRESETS.length].look;
}
var NAME_POOLS = {
  restaurant: ["Mama Rosa's", "The Golden Spoon", "Ember & Oak", "Lucky Dragon"],
  convenience: ["QuickMart", "Corner Depot", "24/7 Express", "GrabNGo"],
  coffee: ["Bean Scene", "Roast Republic", "The Daily Grind", "Brewtopia"],
  bakery: ["Flour Power", "The Rolling Pin", "Crumb & Crust", "Sweet Rise"],
  barber: ["Fade Factory", "The Sharp Edge", "Clipper City", "Uptown Cuts"]
}, STANCES = ["discount", "quality", "copycat"], STANCE_DESC = {
  discount: "undercutting your prices",
  quality: "competing on quality",
  copycat: "copying your playbook"
};
function playerAttractiveness(s) {
  let priceMult = priceLevelOf(s.priceLevel).mult, valueForMoney = (0.55 + s.reputation / 100 * 0.6 + (s.storeTier - 1) * 0.12) / Math.pow(priceMult, 0.8), freshness = 1 - s.fatigue / 100 * 0.25;
  return valueForMoney * freshness;
}
var WANTS = [
  {
    id: "raise", weight: (m) => m.monthsEmployed >= 3 ? 1.2 : 0.3,
    ask: (n) => `${n} has been working up to asking you about money for about three weeks now.`,
    line: (n) => `${n}: "Can I grab you later? It's about… you know. Pay."`,
    short: "wants a raise",
    cost: (s, m) => wagePerHead(s) * 2, ap: 0, energy: 4,
    fix: "Two months' wages, paid now",
    grant: (m) => ({ ...m, morale: clamp2(m.morale + 26, 0, 100) }),
    done: (n) => `${n} is grinning at the floor and pretending not to.`
  },
  {
    id: "training", weight: (m) => m.skill <= 2 ? 1.1 : 0.4,
    ask: (n) => `${n} keeps watching how the good ones do it and getting it almost right.`,
    line: (n) => `${n}: "Is there a course or something? I want to actually be good at this."`,
    short: "wants training",
    cost: (s) => Math.round(900 * s.macro.cpi), ap: 1, energy: 5,
    fix: "A fortnight of proper training",
    grant: (m) => ({ ...m, skill: Math.min(5, m.skill + 1), morale: clamp2(m.morale + 16, 0, 100) }),
    done: (n) => `${n} came back sharper. You can see it on the floor.`
  },
  {
    id: "shift", weight: () => 0.9,
    ask: (n) => `${n} has swapped three shifts this month and is running out of favours.`,
    line: (n) => `${n}: "Any chance of a word about the rota? Nothing dramatic."`,
    short: "wants a shift change",
    cost: () => 0, ap: 1, energy: 7,
    fix: "An afternoon redoing the rota around them",
    grant: (m) => ({ ...m, morale: clamp2(m.morale + 18, 0, 100) }),
    done: (n) => `${n}'s week works now. It cost you an afternoon.`
  },
  {
    id: "thanks", weight: (m) => m.morale < 55 ? 1 : 0.5,
    ask: (n) => `${n} has carried a lot lately and nobody has said so out loud.`,
    line: (n) => `${n}: "Long one. …It's fine. It's fine."`,
    short: "wants to be seen",
    cost: () => 0, ap: 0, energy: 3,
    fix: "Ten minutes and say it properly",
    grant: (m) => ({ ...m, morale: clamp2(m.morale + 13, 0, 100) }),
    done: (n) => `${n} shrugged it off, then stood a little straighter all shift.`
  }
];
var wantOf = (m) => m.want ? WANTS.find((w) => w.id === m.want.id) ?? null : null;
function wantCost(s, m) {
  let w = wantOf(m);
  return w ? { cash: w.cost(s, m), ap: w.ap, energy: w.energy } : null;
}
function canGrantWant(s, id) {
  let m = s.roster.find((x) => x.id === id), w = wantOf(m || {});
  if (!m || !w) return { ok: false, why: "Nothing outstanding." };
  let c = wantCost(s, m);
  return s.cash < c.cash ? { ok: false, why: `Needs ${money(c.cash)}.` } : s.ap < c.ap ? { ok: false, why: `Needs ${c.ap} AP. You have ${s.ap}.` } : canSpendEnergy(s, c.energy);
}
function grantWant(s, id) {
  let m = s.roster.find((x) => x.id === id), w = wantOf(m || {});
  if (!m || !w) return s;
  let c = wantCost(s, m);
  return {
    ...s, cash: s.cash - c.cash, ap: s.ap - c.ap,
    roster: s.roster.map((x) => x.id === id ? { ...w.grant(x), want: null } : x),
    morale: clamp2(s.morale + 5, 0, 100),
    log: [...s.log, `\u{1F91D} ${w.done(m.name)}`]
  };
}
// Once a month: new asks appear, and the ones you have left sitting bite.
// Seeded dice. Every roll that can move money, people or rivals comes from here,
// keyed on the run's seed, the month and what the roll is for. Each system gets
// its own stream, so a choice in one can never shift the luck of another, and
// reopening a panel or reloading a save rolls exactly what it rolled before.
function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}
function mulberry32(a) {
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function rng(s, purpose) {
  return mulberry32(hash32(`${s?.seed ?? 0}|${s?.month ?? 0}|${purpose}`));
}
// Today's city. The date picks the seed, the trade and the street, so everyone
// who plays today opens the same shop against the same rivals and the same luck.
// Six months, and none of the head starts earned on earlier runs.
function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function dailyOf(key = todayKey()) {
  let seed = hash32(`bizsim-daily|${key}`);
  return { key, seed, business: BUSINESSES[seed % BUSINESSES.length].id, location: LOCATIONS[(seed >>> 8) % LOCATIONS.length].id, length: "quick" };
}
function dayLabel(key) {
  return new Date(`${key}T12:00:00`).toLocaleDateString(void 0, { month: "short", day: "numeric" });
}
function readDaily() {
  try {
    return JSON.parse(store.get(DAILY_RESULTS_KEY) || "{}") || {};
  } catch {
    return {};
  }
}
// Only the first finish counts. Replaying the same city knowing what is coming
// is practice, and the result you already posted stands.
function recordDaily(s, score) {
  let all = readDaily();
  if (all[s.daily]) return { ...all[s.daily], first: false };
  let r = { grade: score.grade, valuation: Math.round(score.valuation), bankrupt: !!s.bankrupt, months: s.history.length };
  all[s.daily] = r;
  let keys = Object.keys(all).sort();
  for (let k of keys.slice(0, Math.max(0, keys.length - 60))) delete all[k];
  return store.set(DAILY_RESULTS_KEY, JSON.stringify(all)), me() && syncProgress().catch(() => {
  }), { ...r, first: true };
}
function dailyLine(key, r) {
  let d = dailyOf(key), biz = businessOf(d.business).name, loc = locationOf(d.location).name;
  return `BizSim, ${dayLabel(key)}: ${biz}, ${loc}. Grade ${r.grade}, ${r.bankrupt ? `closed after ${r.months} months` : `valued at ${money(r.valuation)}`}.`;
}
var dailyMode = false, tuneOpen = false, setupView = "home", runsWhy = "", homeNote = "", acctSignup = true, previewKey = "";
// The first screen answers one question: what do you want to do now? A
// returning player almost always wants their run back, so that is the one loud
// button. Starting fresh is the quieter second. Everything rarer (other runs,
// deleting) sits behind a link on its own screen. A player without an account
// is asked, once, plainly, to make one so the run is still there next time.
var runLine = (r) => `Month ${r.month + 1} of ${r.maxMonths} \xB7 ${money(r.cash)} in the bank`, placeOf = (r) => `${esc(businessOf(r.business).name)}, ${esc(locationOf(r.location).name)}`;
function dailyHomeHtml() {
  let d = dailyOf(), done = readDaily()[d.key], live = loadSave(DAILY_SAVE_KEY), going = live?.daily === d.key,
    sub = done ? `You scored ${done.grade}, ${done.bankrupt ? "closed early" : money(done.valuation)}. Replays are practice.` : going ? `Month ${live.month + 1} of 6. Your run is waiting.` : "Six months. The same street and the same luck for everyone today.";
  return `<section class="daily-card">
    <div class="daily-what"><span class="lbl">Today's city \xB7 ${dayLabel(d.key)}</span><b>${placeOf(d)}</b><small>${sub}</small></div>
    <button class="secondary" type="button" id="dailyRun">${done ? "Practice" : going ? "Continue" : "Play"}</button>
  </section>`;
}
function accountHomeHtml() {
  if (!CLOUD) return "";
  let u = me();
  return u ? "" : `<section class="daily-card acct-card">
    <div class="daily-what"><span class="lbl">Keep your progress</span><b>Save your runs to an account</b><small>Sign in on any device and pick up where you left off.</small></div>
    <button class="secondary" type="button" id="acctOpen">Create account</button>
  </section>`;
}
function homeHtml() {
  let runs = savedRuns(), hero = runs[0], note = homeNote || accountNote, u = me();
  return homeNote = accountNote = "", `<div class="inner home">
    <header class="brand"><h1>Biz<em>Sim</em> 3D</h1><p>Open a shop. Keep it alive. See what it is worth.</p></header>
    ${note ? `<p class="note good">${note}</p>` : ""}
    <div class="home-main">${hero ? `
      <section class="hero">
        <span class="lbl">Pick up where you left off</span>
        <b>${placeOf(hero.s)}</b>
        <small>${runLine(hero.s)}</small>
        <button class="primary" type="button" data-continue="${hero.n}">Continue</button>
      </section>
      <button class="secondary" type="button" id="homeNew">Start a new run</button>` : `
      <section class="hero">
        <span class="lbl">Your first shop</span>
        <b>Pick a trade and a street, then run it month by month.</b>
        <button class="primary" type="button" id="homeNew">Open your first shop</button>
      </section>`}
    </div>
    ${accountHomeHtml()}
    ${dailyHomeHtml()}
    <nav class="home-links">${runs.length + cloudRuns.length ? '<button class="linkish" type="button" id="homeRuns">Manage runs</button>' : ""}${CLOUD && !u ? '<button class="linkish" type="button" id="acctSignIn">Sign in</button>' : ""}${u ? `<span class="acct-who">Saving to ${esc(u.email)}</span><button class="linkish" type="button" id="acctOut">Sign out</button>` : ""}</nav>
  </div>`;
}
function runsViewHtml() {
  let row = (r, attrs) => `<div class="run-row">
      <div class="run-what"><b>${placeOf(r)}</b><small>${runLine(r)}</small></div>
      <button class="quiet" type="button" ${attrs.drop}>Delete</button>
      <button class="secondary" type="button" ${attrs.go}>Continue</button>
    </div>`;
  return `<div class="inner home">
    <header class="sub-top"><button class="linkish" type="button" id="homeBack">‹ Back</button><h2>Your runs</h2>${runsWhy ? `<p class="note good">${runsWhy}</p>` : ""}</header>
    <div class="runs">${savedRuns().map(({ n, s: r }) => row(r, { drop: `data-drop="${n}"`, go: `data-continue="${n}"` })).join("")}${cloudRuns.map((r, i) => row(r, { drop: `data-cdrop="${i}"`, go: `data-cgo="${i}"` })).join("")}</div>
  </div>`;
}
function accountViewHtml() {
  return `<div class="inner home">
    <header class="sub-top"><button class="linkish" type="button" id="homeBack">‹ Back</button><h2>${acctSignup ? "Create your account" : "Sign in"}</h2><p class="note">${acctSignup ? "Your runs save to it. Sign in on any device to pick them up." : "Your runs come back with you."}</p></header>
    ${accountFormHtml(acctSignup)}
  </div>`;
}
var joinedNote = (got) => got.failed ? "Signed in. Your runs will copy to your account once the connection is back." : got.added ? `Signed in. ${got.added === 1 ? "The run on this device is" : `The ${got.added} runs on this device are`} now in your account.` : "Signed in. Your runs save to your account.";
// Room for a run from the account: a free slot, or one holding a run the
// account already has safely.
function slotForCloudRun() {
  let n = freeSlot();
  if (n) return n;
  let u = me(), dirty = readList(DIRTY_KEY), safe = savedRuns().filter(({ s: r }) => r.cloudUser === u?.id && !dirty.includes(r.runId));
  return safe.length ? safe[safe.length - 1].n : 0;
}
function renderHome(el) {
  let hero = savedRuns()[0]?.s;
  // The shop behind the menu is the one the loud button will take you back to.
  setupView === "home" && (hero ? rebuildPreview(hero.business, hero.location, hero.ownerName || "") : rebuildPreview());
  el.innerHTML = setupView === "runs" ? runsViewHtml() : setupView === "account" ? accountViewHtml() : homeHtml(), el.hidden = false;
  let go = (v) => (setupView = v, runsWhy = "", renderSetup());
  // Coming back signed in: catch this device up with the account, then redraw.
  // Once per page load, so a device that is offline does not keep retrying.
  let redraw = () => mode === "setup" && setupView === "home" && renderSetup();
  me() && !autoSynced && (autoSynced = true, syncAccount().then(redraw, redraw));
  $2("homeBack")?.addEventListener("click", () => go("home"));
  $2("homeRuns")?.addEventListener("click", () => go("runs"));
  $2("acctOpen")?.addEventListener("click", () => (acctSignup = true, go("account")));
  $2("acctSignIn")?.addEventListener("click", () => (acctSignup = false, go("account")));
  $2("acctOut")?.addEventListener("click", async (ev) => {
    ev.currentTarget.disabled = true, await signOut(), homeNote = "Signed out. Your runs are waiting in your account.", go("home");
  });
  setupView === "account" && wireAccountForm(el, acctSignup, (got) => (homeNote = joinedNote(got), go("home")), () => (acctSignup = !acctSignup, renderSetup()));
  $2("homeNew")?.addEventListener("click", () => {
    if (!freeSlot() || runCount() >= SLOTS) return setupView = "runs", runsWhy = "Three runs are saved. Delete one to start another.", renderSetup();
    setupView = "wizard", setupStep = 0, dailyMode = false, tuneOpen = false, wizPicked = {}, renderSetup();
  });
  $2("dailyRun")?.addEventListener("click", () => {
    if (sel.name || loadSave(DAILY_SAVE_KEY)?.daily === todayKey()) return startDaily();
    setupView = "wizard", dailyMode = true, tuneOpen = false, setupStep = SETUP_STEPS.length - 1, renderSetup();
  });
  el.querySelectorAll("[data-continue]").forEach((b) => b.addEventListener("click", () => {
    let n = Number(b.dataset.continue), st = loadSave(slotKey(n));
    st && (beginPlay(), startRunWith({ ...st, slot: n }, false));
  }));
  el.querySelectorAll("[data-cgo]").forEach((b) => b.addEventListener("click", () => {
    let st = cloudRuns[Number(b.dataset.cgo)], n = slotForCloudRun();
    if (!st) return;
    if (!n) return runsWhy = "This device is still copying a run to your account. Try again in a moment.", renderSetup();
    let out = loadSave(slotKey(n));
    cloudRuns = cloudRuns.filter((r) => r !== st), out && (cloudRuns = [...cloudRuns, out]);
    store.set(slotKey(n), JSON.stringify({ ...st, slot: n })), beginPlay(), startRunWith({ ...st, slot: n }, false);
  }));
  // Two clicks, and the second has to come soon after the first.
  let twice = (b) => b.classList.contains("danger") ? true : (b.classList.add("danger"), b.textContent = "Delete for good?", setTimeout(() => b.isConnected && (b.classList.remove("danger"), b.textContent = "Delete"), 4e3), false);
  el.querySelectorAll("[data-drop]").forEach((b) => b.addEventListener("click", () => {
    if (!twice(b)) return;
    let n = Number(b.dataset.drop), st = loadSave(slotKey(n));
    store.del(slotKey(n)), forgetRun(st), runsWhy = "", runCount() ? renderSetup() : go("home");
  }));
  el.querySelectorAll("[data-cdrop]").forEach((b) => b.addEventListener("click", () => {
    if (!twice(b)) return;
    let st = cloudRuns[Number(b.dataset.cdrop)];
    cloudRuns = cloudRuns.filter((r) => r !== st), forgetRun(st), runsWhy = "", runCount() ? renderSetup() : go("home");
  }));
}
function startDaily() {
  let d = dailyOf(), live = loadSave(DAILY_SAVE_KEY);
  if (dailyMode = false, live?.daily === d.key) return beginPlay(), startRunWith(live, false);
  let avatar = { skin: 0, hair: 0, hairColor: 0, look: { ...sel.look } }, len = runLengthOf(d.length);
  runId = newRunId(), track("start", {
    business: d.business, location: d.location, length: d.length, months: len.months, minutes: len.minutes, daily: true,
    w: window.innerWidth, h: window.innerHeight, touch: matchMedia("(pointer: coarse)").matches
  });
  let st = freshState(d.business, d.location, sel.name, avatar, d.length, d.seed);
  st = { ...st, daily: d.key, runId, log: [...st.log, `\u{1F4C5} Today's city. Everyone playing today got this street, these rivals and this luck.`] };
  beginPlay(), startRunWith(st, true);
}
function newSeed() {
  return (crypto.getRandomValues?.(new Uint32Array(1))[0] ?? Math.floor(Math.random() * 4294967296)) >>> 0;
}
function stepWants(A, r = Math.random) {
  A.roster = A.roster.map((m) => {
    if (m.role === "manager") return m;
    if (m.want) {
      let months = (m.want.months ?? 0) + 1;
      return { ...m, morale: clamp2(m.morale - (months >= 3 ? 7 : 4), 0, 100), want: { ...m.want, months } };
    }
    if (r() > 0.22) return m;
    let pool = WANTS.filter((w) => w.id !== "thanks" || m.morale < 70), total = pool.reduce((a, w) => a + w.weight(m), 0), roll = r() * total;
    for (let w of pool) if ((roll -= w.weight(m)) <= 0) return { ...m, want: { id: w.id, months: 0 } };
    return m;
  });
  let waiting = A.roster.filter((m) => m.want);
  waiting.length && A.log.push(waiting.length === 1 ? `\u{1F4AC} ${waiting[0].name} ${WANTS.find((w) => w.id === waiting[0].want.id).short}. It is on the rota board.` : `\u{1F4AC} ${waiting.length} of the team are waiting on you for something. Check the rota.`);
}
var PRICE_AP = 2, PRICE_ENERGY = 5, HIRE_AP = 1, HIRE_ENERGY = 7, LETGO_ENERGY = 9, PROMOTE_AP = 2, PROMOTE_ENERGY = 6, MAX_STAFF = 14;
var wagePerHead = (s) => Math.round(businessOf(s.business).wagePerStaff * locationOf(s.location).wageMult * s.macro.cpi);
// What last month actually asked of the floor. Before there is a month to look
// at, the opening roster is the only honest answer.
function staffNeededNow(s) {
  let last = s.history[s.history.length - 1];
  return last ? Math.max(1, Math.ceil(last.customers / 30 / businessOf(s.business).custPerStaffPerDay)) : s.staff;
}
function canHire(s) {
  return s.staff >= MAX_STAFF ? { ok: false, why: "The floor is full." } : s.ap < HIRE_AP ? { ok: false, why: `Needs ${HIRE_AP} AP. You have ${s.ap}.` } : canSpendEnergy(s, HIRE_ENERGY);
}
function hireOne(s) {
  let m = genStaff("staff", 0, rng(s, "hire:" + s.roster.length), s.roster.map((p) => p.name));
  return {
    ...s, staff: s.staff + 1, ap: s.ap - HIRE_AP, roster: [...s.roster, m],
    log: [...s.log, `\u{1F91D} Took ${m.name} on. ${money(wagePerHead(s))} a month, skill ${m.skill}.`]
  };
}
// A month's wage out the door, and the rest of the floor watches you do it.
function letGo(s, id) {
  let m = s.roster.find((x) => x.id === id);
  if (!m || m.role === "manager" || s.staff <= 1) return s;
  let pay = wagePerHead(s);
  return {
    ...s, staff: s.staff - 1, cash: s.cash - pay,
    roster: s.roster.filter((x) => x.id !== id),
    morale: clamp2(s.morale - 9, 0, 100),
    log: [...s.log, `\u{1F4E6} Let ${m.name} go. ${money(pay)} in severance, and a quiet afternoon afterwards.`]
  };
}
function canPromote(s, id) {
  let m = s.roster.find((x) => x.id === id);
  return managerOf(s) ? { ok: false, why: "You already have a manager." } : !m || m.role === "manager" ? { ok: false, why: "Not one of yours." } : s.ap < PROMOTE_AP ? { ok: false, why: `Needs ${PROMOTE_AP} AP. You have ${s.ap}.` } : canSpendEnergy(s, PROMOTE_ENERGY);
}
function promote(s, id) {
  let m = s.roster.find((x) => x.id === id);
  return !m || managerOf(s) ? s : {
    ...s, ap: s.ap - PROMOTE_AP,
    roster: s.roster.map((x) => x.id === id ? { ...x, role: "manager", skill: Math.min(5, x.skill + 2), morale: clamp2(x.morale + 12, 0, 100) } : x),
    morale: clamp2(s.morale + 4, 0, 100),
    log: [...s.log, `\u{1F511} Made ${m.name} your manager. They can hold the place without you now.`]
  };
}
function rivalPullOf(s, priceLevel) {
  let loc = locationOf(s.location), lvl = priceLevelOf(priceLevel ?? s.priceLevel).mult;
  return loc.competitorPressure * 0.35 + s.competitors.reduce((a, c2) => {
    let pull = competitorAttractiveness(c2);
    return c2.stance === "discount" && (pull *= lvl >= 1.15 ? 1.3 : 1), c2.stance === "quality" && (pull *= s.reputation < 50 ? 1.25 : 0.95), a + pull;
  }, 0);
}
// The same arithmetic the month runs on, asked a hypothetical question. Events,
// the month's own plan and the service multiplier are left out: those are luck
// and what you do next, not what the price is worth today.
function priceOutlook(s, id) {
  let biz = businessOf(s.business), loc = locationOf(s.location), month = s.month + 1,
    traffic = loc.footTrafficPerDay * Math.pow(1 + loc.growthPerMonth, month),
    calMonth = (month - 1 + 2) % 12 + 1,
    seasonality = 1 + biz.seasonalAmp * Math.cos((calMonth - biz.peakMonth) % 12 / 12 * Math.PI * 2),
    repMult = 0.6 + s.reputation / 100 * 0.8,
    priceMult = priceLevelOf(id).mult,
    mkt = MARKETING_TIERS.find((m) => m.id === s.marketingTier),
    cond = s.condition ?? 100,
    conditionMult = cond >= 40 ? 1 : 1 - (40 - cond) * 4e-3,
    walk = 0;
  for (let seg of SEGMENTS) {
    let base = traffic * loc.segmentMix[seg.id] * biz.capture * biz.affinity[seg.id];
    walk += base * Math.pow(priceMult, -seg.priceElasticity) * (1 + mkt.boost * seg.marketingResponse) * Math.max(0.1, 1 - s.fatigue / 100 * 0.5 * seg.fatigueSensitivity) * repMult * s.macro.confidence * (1 + s.productLines * 0.04) * seasonality * conditionMult;
  }
  let at = { ...s, priceLevel: id }, you = playerAttractiveness(at),
    share = you / (you + rivalPullOf(at, id)),
    loyal = s.loyalty * 3 / 30 * (1 - s.fatigue / 100 * 0.3) * s.macro.confidence,
    want = walk * share + loyal,
    capacity = biz.baseCapacityPerDay * TIER_CAPACITY_MULT[s.storeTier - 1] * (s.pavementLicence ? 1.12 : 1),
    served = Math.min(want, capacity),
    ticket = biz.baseTicket * localTicketMult(biz, loc) * priceMult * (1 + s.productLines * 0.06) * s.macro.cpi;
  return { ticket, perDay: served, turnedAway: Math.max(0, want - capacity), revenue: served * 30 * ticket };
}
function canSetPrice(s, id) {
  return id === s.priceLevel ? { ok: false, why: "Already what you charge." } : s.priceMonth === s.month ? { ok: false, why: "You already changed the board this month." } : s.ap < PRICE_AP ? { ok: false, why: `Needs ${PRICE_AP} AP. You have ${s.ap}.` } : canSpendEnergy(s, PRICE_ENERGY);
}
function competitorAttractiveness(c2) {
  let rampUp = Math.min(1, 0.5 + c2.monthsActive * 0.085), openingBuzz = c2.monthsActive <= 1 ? 1.15 : 1;
  return c2.strength * rampUp * openingBuzz;
}
function stepCompetitors(e, recentMargin, r = Math.random) {
  let loc = locationOf(e.location), headlines = [], competitors = e.competitors.map((c2) => ({ ...c2, monthsActive: c2.monthsActive + 1 })), you = playerAttractiveness(e);
  competitors = competitors.filter((c2) => {
    let exitChance = (competitorAttractiveness(c2) < you * 0.62 ? 0.22 : 0.02) + Math.max(0, c2.monthsActive - 14) * 0.02;
    return r() < exitChance ? (headlines.push(`\u{1F3EA} ${c2.name} closed its doors. One less rival on the street.`), false) : true;
  });
  let maxRivals = e.location === "high" ? 3 : e.location === "average" ? 2 : 1;
  if (competitors.length < maxRivals) {
    let marginLure = Math.min(0.6, Math.max(0, recentMargin) * 2), boomLure = e.macro.phase === "boom" ? 0.35 : e.macro.phase === "recession" ? -0.5 : 0, entryChance = loc.competitorPressure * 0.09 * (1 + marginLure + boomLure);
    if (r() < entryChance) {
      let pool = NAME_POOLS[e.business], used = new Set(competitors.map((c2) => c2.name)), available = pool.filter((n) => !used.has(n));
      if (available.length) {
        let m = STANCES[Math.floor(r() * STANCES.length)], c2 = {
          id: `rv-${e.month}-${Math.floor(r() * 1e6)}`,
          name: available[Math.floor(r() * available.length)],
          stance: m,
          strength: 0.45 + r() * 0.4,
          monthsActive: 0
        };
        competitors.push(c2), headlines.push(`\u{1F3E2} ${c2.name} just opened nearby \u2014 ${STANCE_DESC[c2.stance]}.`);
      }
    }
  }
  let rivalPull = loc.competitorPressure * 0.35 + competitors.reduce((a, c2) => {
    let pull = competitorAttractiveness(c2);
    return c2.stance === "discount" && (pull *= priceLevelOf(e.priceLevel).mult >= 1.15 ? 1.3 : 1), c2.stance === "quality" && (pull *= e.reputation < 50 ? 1.25 : 0.95), a + pull;
  }, 0), i = you / (you + rivalPull);
  return { competitors, headlines, playerShare: i };
}
var EVENTS = [
  {
    id: "viral-review",
    weight: (s) => 1 + s.reputation / 50,
    roll: () => ({
      headline: "\u{1F4C8} A glowing review goes viral! Crowds pour in.",
      good: true,
      repDelta: 6,
      effect: {
        id: "viral-review",
        label: "Viral review",
        monthsLeft: 2,
        demandMult: 1.3,
        cogsMult: 1,
        good: true
      }
    })
  },
  {
    id: "festival",
    weight: () => 1,
    roll: () => ({
      headline: "\u{1F389} A local festival brings the whole area out.",
      good: true,
      effect: {
        id: "festival",
        label: "Local festival",
        monthsLeft: 1,
        demandMult: 1.4,
        cogsMult: 1,
        good: true
      }
    })
  },
  {
    id: "celebrity",
    weight: (s) => 0.3 + s.reputation / 100,
    roll: () => ({
      headline: "\u{1F31F} A celebrity was spotted at your place. Everyone wants in!",
      good: true,
      repDelta: 10,
      effect: {
        id: "celebrity",
        label: "Celebrity buzz",
        monthsLeft: 1,
        demandMult: 1.5,
        cogsMult: 1,
        good: true
      }
    })
  },
  {
    id: "bad-press",
    weight: (s) => 1 + (100 - s.reputation) / 60,
    roll: () => ({
      headline: "\u{1F4C9} A scathing review is making the rounds online.",
      good: false,
      choice: {
        id: "bad-press",
        headline: "\u{1F4C9} A scathing review is going viral",
        body: "A prominent reviewer torched you online and it's spreading. How do you respond?",
        options: [
          {
            label: "Public apology + staff retraining ($1,500)",
            hint: "Costs money now, contains the damage"
          },
          { label: "Ignore it", hint: "Free, but the story runs its course" }
        ]
      }
    })
  },
  {
    id: "supply-spike",
    weight: (s) => (s.supplierDealMonths > 0 ? 0.3 : 1) * (s.macro.phase === "boom" ? 1.5 : 1) * Math.min(1.2, businessOf(s.business).cogsRate * 2.5),
    roll: () => ({
      headline: "\u{1F69A} Supplier prices spike. Your cost of goods jumps.",
      good: false,
      effect: {
        id: "supply-spike",
        label: "Supply costs up",
        monthsLeft: 2,
        demandMult: 1,
        cogsMult: 1.2,
        good: false
      }
    })
  },
  {
    id: "supplier-deal",
    weight: (s) => s.supplierDealMonths > 0 ? 0 : 0.9 * Math.min(1.2, businessOf(s.business).cogsRate * 2.5),
    roll: () => ({
      headline: "\u{1F91D} A supplier is offering a contract.",
      good: true,
      choice: {
        id: "supplier-deal",
        headline: "\u{1F91D} Supplier contract on the table",
        body: "A regional supplier offers to lock in your goods cost 8% below market for 6 months. Signing costs a $1,000 onboarding fee.",
        options: [
          {
            label: "Sign the contract ($1,000)",
            hint: "-8% cost of goods for 6 months, shields you from supply spikes"
          },
          { label: "Stay flexible", hint: "No fee, no protection" }
        ]
      }
    })
  },
  {
    id: "influencer",
    weight: (s) => 0.7 + (s.marketingTier !== "none" ? 0.4 : 0),
    roll: () => ({
      headline: "\u{1F4F1} An influencer wants to feature you.",
      good: true,
      choice: {
        id: "influencer",
        headline: "\u{1F4F1} Influencer collab offer",
        body: "A popular local influencer will feature your business for $2,000. Expect a big rush \u2014 and a crowd that expects something new next time.",
        options: [
          {
            label: "Pay $2,000 for the feature",
            hint: "+40% demand for a month, +8 customer fatigue after"
          },
          { label: "Pass", hint: "Keep the cash" }
        ]
      }
    })
  },
  {
    id: "inspection-notice",
    weight: (s) => s.inspectionDue ? 0 : 0.8,
    roll: () => ({
      headline: "\u{1F4CB} Notice: a health & safety inspector will visit next month.",
      good: false,
      armsInspection: true
    })
  },
  {
    id: "breakdown",
    weight: (s) => s.month < 4 || s.condition >= 45 ? 0 : 0.5 + (45 - s.condition) / 22,
    roll: (s, r = Math.random) => ({
      headline: "\u{1F527} The equipment finally gave out \u2014 you knew it was coming. Emergency repairs hurt.",
      good: false,
      cashDelta: -Math.round((1500 + r() * 2e3) * s.macro.cpi),
      conditionDelta: 30
    })
  },
  {
    id: "rate-hike",
    weight: (s) => s.interestRate < 11 && (s.macro.phase === "boom" || s.macro.phase === "steady") ? 0.7 : 0.1,
    roll: () => ({
      headline: "\u{1F3E6} The central bank hiked rates. Borrowing just got pricier.",
      good: false,
      rateDelta: 1
    })
  },
  {
    id: "rate-cut",
    weight: (s) => s.interestRate > 3 && (s.macro.phase === "downturn" || s.macro.phase === "recession") ? 1.2 : 0.15,
    roll: () => ({
      headline: "\u{1F3E6} The central bank cut rates. Loans are cheaper now.",
      good: true,
      rateDelta: -1
    })
  }
];
function maybeRollEvent(e, r = Math.random) {
  if (r() > 0.45) return null;
  let weights = EVENTS.map((s) => s.weight(e)), active = new Set(e.effects.map((e2) => e2.id));
  EVENTS.forEach((e2, i) => {
    active.has(e2.id) && (weights[i] = 0);
  });
  let total = weights.reduce((a2, b) => a2 + b, 0);
  if (total <= 0) return null;
  let a = r() * total;
  for (let i = 0; i < EVENTS.length; i++) if (a -= weights[i], a <= 0) return EVENTS[i].roll(e, r);
  return null;
}
function resolveChoice(s, optionIndex) {
  let c2 = s.pendingChoice;
  if (!c2) return { state: s, lines: [] };
  let next = { ...s, effects: [...s.effects], pendingChoice: null }, lines = [];
  return c2.id === "bad-press" ? optionIndex === 0 ? (next.cash -= 1500, next.reputation = Math.max(0, next.reputation - 3), next.effects.push({
    id: "bad-press",
    label: "Bad press (contained)",
    monthsLeft: 1,
    demandMult: 0.88,
    cogsMult: 1,
    good: false
  }), lines.push("\u{1F9EF} You apologized publicly and retrained staff. The story fizzled early.")) : (next.reputation = Math.max(0, next.reputation - 8), next.effects.push({
    id: "bad-press",
    label: "Bad press",
    monthsLeft: 2,
    demandMult: 0.75,
    cogsMult: 1,
    good: false
  }), lines.push("\u{1F648} You ignored the review. It kept circulating.")) : c2.id === "supplier-deal" ? optionIndex === 0 ? (next.cash -= 1e3, next.supplierDealMonths = 6, lines.push("\u{1F91D} Supplier contract signed: goods cost locked 8% below market for 6 months.")) : lines.push("You passed on the supplier contract.") : c2.id === "influencer" && (optionIndex === 0 ? (next.cash -= 2e3, next.effects.push({
    id: "influencer",
    label: "Influencer feature",
    monthsLeft: 1,
    demandMult: 1.4,
    cogsMult: 1,
    good: true
  }), next.fatigue = Math.min(100, next.fatigue + 8), lines.push("\u{1F4F1} The influencer post is live \u2014 brace for the rush.")) : lines.push("You passed on the influencer collab.")), next.log = [...next.log, ...lines], { state: next, lines };
}
var PHASE_PARAMS = {
  boom: {
    confidence: 1.12,
    inflationMonthly: 6e-3,
    rateAnchor: 8,
    label: "Boom",
    emoji: "\u{1F525}"
  },
  steady: {
    confidence: 1,
    inflationMonthly: 25e-4,
    rateAnchor: 5.5,
    label: "Steady",
    emoji: "\u2696\uFE0F"
  },
  downturn: {
    confidence: 0.92,
    inflationMonthly: 12e-4,
    rateAnchor: 4,
    label: "Downturn",
    emoji: "\u{1F327}\uFE0F"
  },
  recession: {
    confidence: 0.82,
    inflationMonthly: 3e-4,
    rateAnchor: 2.8,
    label: "Recession",
    emoji: "\u{1F9CA}"
  }
}, TRANSITIONS = {
  boom: [0.8, 0.17, 0.03, 0],
  steady: [0.07, 0.84, 0.09, 0],
  downturn: [0.02, 0.16, 0.68, 0.14],
  recession: [0, 0.05, 0.22, 0.73]
}, PHASES = ["boom", "steady", "downturn", "recession"];
function newMacro() {
  return {
    phase: "steady",
    monthsInPhase: 0,
    cpi: 1,
    inflationYoY: 3,
    confidence: 1,
    rateAnchor: PHASE_PARAMS.steady.rateAnchor
  };
}
var PHASE_HEADLINES = {
  boom: "\u{1F4F0} The economy is booming \u2014 consumers are spending freely.",
  steady: "\u{1F4F0} The economy has settled into a steady rhythm.",
  downturn: "\u{1F4F0} Economic slowdown: shoppers are tightening their belts.",
  recession: "\u{1F4F0} Recession declared. Expect lean months ahead."
};
function stepMacro(m, r = Math.random) {
  let probs = TRANSITIONS[m.phase], fatigueShift = Math.min(0.15, Math.max(0, (m.monthsInPhase - 8) * 0.02)), A = r() * (1 - fatigueShift * 0), nextPhase = m.phase, idx = PHASES.indexOf(m.phase), adjusted = probs.map((p, i) => i === idx ? p - fatigueShift : p + fatigueShift / 3), total = adjusted.reduce((a, b) => a + b, 0);
  A = r() * total;
  for (let c = 0; c < PHASES.length; c++) if (A -= adjusted[c], A <= 0) {
    nextPhase = PHASES[c];
    break;
  }
  let phaseChanged = nextPhase !== m.phase, params = PHASE_PARAMS[nextPhase], inflation = params.inflationMonthly * (0.7 + r() * 0.6), f = m.cpi * (1 + inflation), g = m.confidence + (params.confidence - m.confidence) * 0.35;
  return {
    macro: {
      phase: nextPhase,
      monthsInPhase: phaseChanged ? 1 : m.monthsInPhase + 1,
      cpi: f,
      inflationYoY: (Math.pow(1 + inflation, 12) - 1) * 100,
      confidence: g,
      rateAnchor: params.rateAnchor
    },
    phaseChanged,
    headline: phaseChanged ? PHASE_HEADLINES[nextPhase] : null
  };
}
function phaseDisplay(phase) {
  return PHASE_PARAMS[phase];
}
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), FIRST_NAMES = [
  "Maya",
  "Jordan",
  "Chris",
  "Aisha",
  "Leo",
  "Nina",
  "Omar",
  "Tasha",
  "Felix",
  "Rosa",
  "Devon",
  "Kim",
  "Ivan",
  "Gloria",
  "Pete",
  "Simone"
], staffSeq = 0;
function genStaff(role = "staff", t = 0, r = Math.random, taken = []) {
  staffSeq += 1;
  // Two people with one name on a crew of six reads as a bug, not a coincidence.
  let free = FIRST_NAMES.filter((n) => !taken.includes(n)), names = free.length ? free : FIRST_NAMES, o = names[Math.floor(r() * names.length)];
  return {
    id: `st-${Date.now().toString(36)}-${staffSeq}`,
    name: o,
    skill: role === "manager" ? 4 : 1 + Math.floor(r() * 2),
    hustle: 35 + Math.floor(r() * 60),
    morale: 60 + Math.floor(r() * 20),
    monthsEmployed: t,
    role
  };
}
function buildRoster(count, monthsEmployed = 0, r = Math.random) {
  let out = [];
  for (let i = 0; i < Math.max(1, count); i++) out.push(genStaff("staff", monthsEmployed, r, out.map((p) => p.name)));
  return out;
}
function managerOf(s) {
  return s.roster.find((m) => m.role === "manager") ?? null;
}
function reconcileRoster(e, r = Math.random) {
  let roster = e.roster.map((m) => ({ ...m }));
  for (; roster.length < e.staff; ) roster.push(genStaff("staff", 0, r, roster.map((p) => p.name)));
  for (; roster.length > e.staff && roster.length > 1; ) {
    let cuttable = roster.filter((m) => m.role !== "manager");
    if (!cuttable.length) break;
    let lowest = cuttable.reduce((a, b) => a.morale <= b.morale ? a : b);
    roster.splice(roster.findIndex((m) => m.id === lowest.id), 1);
  }
  return roster;
}
var ACTIVITIES = [
  {
    id: "serve",
    venue: "inside",
    energy: 15,
    label: (b) => ({
      restaurant: "Wait the tables",
      coffee: "Serve the line",
      bakery: "Serve the counter",
      convenience: "Work the till",
      barber: "Take the next chair"
    })[b] ?? "Work the floor",
    hint: "+1 AP \xB7 customers remember the owner showing up"
  },
  {
    id: "clean",
    venue: "back",
    energy: 18,
    label: () => "Deep clean & maintain",
    hint: "+1 AP \xB7 keeps the place from wearing down"
  },
  {
    id: "help",
    venue: "back",
    energy: 13,
    label: (b) => b === "restaurant" || b === "bakery" ? "Help the kitchen" : "Pitch in out back",
    hint: "+1 AP \xB7 the team notices"
  },
  {
    id: "books",
    venue: "office",
    energy: 8,
    label: () => "Work the books",
    hint: "+1 AP \xB7 find the quiet leaks"
  },
  {
    id: "scout",
    venue: "street",
    energy: 10,
    label: () => "Scout the competition",
    hint: "+1 AP \xB7 walk main street, take notes"
  },
  {
    id: "network",
    venue: "street",
    energy: 11,
    label: () => "Work the market crowd",
    hint: "+1 AP \xB7 faces remember faces"
  }
];
var ERRANDS = [
  {
    id: "supply", place: "depot", once: "month", energy: 14,
    unsuited: ["barber"],
    label: () => "Load the order yourself",
    hint: "Cuts what the month's stock costs you",
    cash: (s) => Math.round(240 * s.macro.cpi),
    apply: (n) => (n.plan.cogsMult *= 0.9, "\u{1F69A} You drove out to Metro and loaded it yourself. No delivery fee, no markup, and you picked over every crate."),
  },
  {
    id: "train", place: "gym", once: "month", energy: 12,
    label: () => "Put an hour in",
    hint: "Costs you now, pays you back when you sleep",
    apply: (n) => (n.trainedMonth = n.month, "\u{1F3CB}\uFE0F An hour on the floor at Iron & Oak. Your legs are finished, but you will sleep like the dead."),
  },
  {
    id: "intel", place: "cafe", once: "month", energy: 6,
    cash: () => 5,
    label: () => "Coffee with the owner",
    hint: "She watches the street all day",
    apply: (n) => {
      n.plan.repDelta += 1;
      let r = n.competitors[0];
      return r ? `\u2615 Ama leaned over the counter and told you what she sees: ${r.name} is ${STANCE_DESC[r.stance]}. "Watch them," she said. "They are not finished."` : "\u2615 Ama poured you one on the house. Nobody has taken the empty unit yet, and she would know first.";
    },
  },
  {
    id: "leaflets", place: "apartments", once: "month", energy: 16,
    label: () => "Leaflet every door",
    hint: "Marketing you pay for with your legs",
    apply: (n) => (n.plan.demandMult *= 1.07, n.plan.loyaltyDelta += 2, "\u{1F4EC} Eleven floors, no lift past the eighth. Every door in the building knows your name now."),
  },
  {
    id: "doors", place: "homes", once: "month", energy: 14,
    label: () => "Knock on doors down Oak Ave",
    hint: "Fewer doors, better ones",
    apply: (n) => (n.plan.loyaltyDelta += 6, n.plan.repDelta += 1, "\u{1F6AA} Oak Avenue answers its own door and asks questions. Slow work, but the ones who said yes meant it."),
  },
  {
    id: "ball", place: "court", once: "month", energy: 10,
    label: () => "Shoot around with whoever is there",
    hint: "The team hears about this kind of thing",
    apply: (n) => (n.plan.moraleDelta += 5, n.plan.loyaltyDelta += 3, n.roster = n.roster.map((m) => ({ ...m, morale: clamp2(m.morale + 4, 0, 100) })), "\u{1F3C0} You lost two games to a sixteen-year-old and the whole block watched. Somehow that helped."),
  },
  {
    id: "lunch", place: "diner", once: "month", energy: 5,
    label: () => "Take the team to lunch",
    hint: "An hour where nobody mentions the shop",
    cash: (s) => Math.round(26 * Math.max(1, s.staff) * s.macro.cpi),
    apply: (n) => (n.plan.moraleDelta += 8, n.roster = n.roster.map((m) => ({ ...m, morale: clamp2(m.morale + 9, 0, 100) })), "\u{1F37D}\uFE0F A long table at the Harbor, and a rule that nobody talks about work. They broke it twice, laughing."),
  },
  {
    id: "permit", place: "cityhall", once: "ever", energy: 10,
    label: () => "Queue for a pavement licence",
    hint: "Tables outside, for good",
    cash: (s) => Math.round(420 * s.macro.cpi),
    has: (s) => !!s.pavementLicence,
    hadWhy: "You already hold the licence.",
    apply: (n) => (n.pavementLicence = true, "\u{1F3DB}\uFE0F Two hours on a plastic chair at City Hall and the stamp is yours. You can put tables on the pavement from now on."),
  },
];
var errandOf = (id) => ERRANDS.find((e) => e.id === id);
var errandCash = (s, e) => e.cash ? e.cash(s) : 0;
function canDoErrand(s, id) {
  let e = errandOf(id);
  if (!e) return { ok: false, why: "Nothing to do here." };
  if ((e.unsuited ?? []).includes(s.business)) return { ok: false, why: "Nothing here for your trade." };
  if (e.once === "ever" && e.has?.(s)) return { ok: false, why: e.hadWhy ?? "Already done." };
  if (e.once === "month" && (s.errandsDone ?? []).includes(id)) return { ok: false, why: "Already done this month" };
  let cash = errandCash(s, e);
  if (cash && s.cash < cash) return { ok: false, why: `Needs ${money(cash)} and you do not have it` };
  return canSpendEnergy(s, e.energy);
}
function doErrand(e, id) {
  let check = canDoErrand(e, id);
  if (!check.ok) return { state: e, line: check.why };
  let def = errandOf(id), cash = errandCash(e, def),
    next = { ...e, roster: e.roster.map((m) => ({ ...m })), plan: { ...e.plan }, log: [...e.log], cash: e.cash - cash, errandsDone: [...e.errandsDone ?? [], id] },
    line = def.apply(next);
  return next.log.push(line), { state: moveEnergy(next, -def.energy, def.label(e.business)), line };
}
var GROWTH_ENERGY = { renovate: 14, product: 10, ads: 6, loan: 8 };
var REST_SHARE = 0.18, REST_ENERGY = 30;
var restMs = () => Math.round(monthMs() * REST_SHARE);
var restMins = () => Math.max(1, Math.round(restMs() / 6e4));
var PICK_ME_UPS = [
  {
    id: "drink",
    name: "Energy drink",
    cost: 4,
    energy: 25,
    verb: "cracked open",
    blurb: "Hits in minutes. You will feel the bill at the end of the month.",
    note: (n) => n ? `Can ${n + 1} \u2014 worth ${Math.max(12, 25 - n * 3)}, and it will cost you ${10 + n * 6}` : "Full kick, 10 of debt"
  },
  {
    id: "coffee",
    name: "Coffee",
    cost: 5,
    energy: 14,
    verb: "drank",
    blurb: "Honest and repeatable, but each cup does a little less than the last.",
    note: (n) => n ? `Cup ${n + 1} \u2014 worth ${Math.max(4, 14 - n * 3)}` : "Full effect"
  },
  {
    id: "kola",
    name: "Kola nut",
    cost: 3,
    energy: 18,
    verb: "broke",
    blurb: "You break it with whoever is on shift. The lift is clean, and they notice.",
    note: (n) => n ? `Shared ${n} today \u2014 worth ${Math.max(6, 18 - n * 5)}` : "+2 team morale"
  }
];
function pickMeUpOf(id) {
  return PICK_ME_UPS.find((p) => p.id === id);
}
// what the next one is actually worth, given how many you have had this month
function pickMeUpValue(s, id) {
  let had = (s.pickMeUps ?? {})[id] ?? 0, p = pickMeUpOf(id);
  return id === "coffee" ? Math.max(4, p.energy - had * 3) : id === "kola" ? Math.max(6, p.energy - had * 5) : Math.max(12, p.energy - had * 3);
}
function canBuyPickMeUp(s, id) {
  let p = pickMeUpOf(id);
  return !p ? { ok: false, why: "Sold out" } : s.cash < p.cost ? { ok: false, why: `You do not have ${money(p.cost)} on you` } : s.energy >= 97 ? { ok: false, why: "You are wide awake already" } : { ok: true };
}
function buyPickMeUp(s, id) {
  let check = canBuyPickMeUp(s, id);
  if (!check.ok) return { state: s, line: check.why, ok: false };
  let p = pickMeUpOf(id), gain = pickMeUpValue(s, id), had = (s.pickMeUps ?? {})[id] ?? 0,
    next = {
      ...s,
      plan: { ...s.plan },
      log: [...s.log],
      cash: s.cash - p.cost,
      pickMeUps: { ...s.pickMeUps ?? {}, [id]: had + 1 },
      // the drink is a loan against next month's self, and the rate goes up
      crashDebt: (s.crashDebt ?? 0) + (id === "drink" ? 10 + had * 6 : 0)
    };
  id === "kola" && (next.plan.moraleDelta += 2), next = moveEnergy(next, gain, p.name);
  let line = id === "drink" ? `\u26A1 You ${p.verb} a can standing on the pavement. +${gain} energy, and you will pay for it.` : id === "coffee" ? `\u2615 You ${p.verb} it too fast and too hot. +${gain} energy.` : `\u{1F90E} You ${p.verb} kola with whoever was on shift. +${gain} energy, and the room warmed up.`;
  return next.log.push(line), { state: next, line, ok: true };
}
function canRest(s) {
  return s.energy >= 92 ? { ok: false, why: "You are wide awake. Nothing to sleep off." } : (s.activeMs || 0) + restMs() >= monthMs() ? { ok: false, why: "Not enough month left to sit down. Close the books." } : { ok: true };
}
// Resting is the only refill that costs no money, because it costs the shop:
// nobody is watching the floor while you are on that bench.
function takeRest(s) {
  if (!canRest(s).ok) return { state: s, line: canRest(s).why, ok: false };
  let next = {
    ...s,
    plan: { ...s.plan },
    log: [...s.log],
    activeMs: (s.activeMs || 0) + restMs(),
    restedThisMonth: (s.restedThisMonth ?? 0) + 1
  };
  // unsupervised: a quiet dip nobody announces at the time
  next = moveEnergy(next, REST_ENERGY, "Sat down on the bench");
  return next.plan.demandMult *= 0.97, next.plan.repDelta -= 1, next.log.push(`\u{1F634} You sat down on a bench in the square with the shop running itself. +${REST_ENERGY} energy, ${restMins()} min of the month gone.`), { state: next, line: `You rested. +${REST_ENERGY} energy, and ${restMins()} minutes of the month gone.`, ok: true };
}
// Spend energy and keep the number honest; every caller goes through here.
function moveEnergy(st, delta, label) {
  let was = st.energy ?? 0, now = clamp2(was + delta, 0, 100), real = Math.round(now - was);
  return real === 0 ? st : {
    ...st,
    energy: now,
    // what actually landed, not what was asked for, so a capped gain reads true
    energyLog: [...st.energyLog ?? [], { label, delta: real }]
  };
}
function logEnergy(st, delta, label) {
  let was = st.energy ?? 0;
  st.energy = clamp2(was + delta, 0, 100);
  let real = Math.round(st.energy - was);
  return real !== 0 && (st.energyLog = [...st.energyLog ?? [], { label, delta: real }]), st;
}
function spendEnergy(st, n, label = "Spent") {
  return moveEnergy(st, -n, label);
}
// What everything costs, for the table in your books.
function energyPriceList(s) {
  let biz = s.business;
  return [
    { group: "Working the shop", rows: ACTIVITIES.map((a) => ({ name: a.label(biz), cost: a.energy, done: s.activitiesDone.includes(a.id) })) },
    { group: "Growing it", rows: [
      { name: "Start a renovation", cost: GROWTH_ENERGY.renovate },
      { name: "Launch a new line", cost: GROWTH_ENERGY.product },
      { name: "Book advertising", cost: GROWTH_ENERGY.ads },
      { name: "Take a loan", cost: GROWTH_ENERGY.loan }
    ] },
    { group: "Getting it back", rows: [
      { name: `Sit down (${restMins()} min of the month)`, cost: -REST_ENERGY },
      ...PICK_ME_UPS.map((p) => ({ name: `${p.name} (${money(p.cost)})`, cost: -pickMeUpValue(s, p.id) })),
      { name: "Sleep between months", cost: -ENERGY_REGEN_PER_MONTH }
    ] }
  ];
}
var ENERGY_TIERS = [
  { at: 70, id: "fresh", name: "Fresh", pace: 1, tone: "var(--cash)" },
  { at: 50, id: "steady", name: "Steady", pace: 1, tone: "var(--cash)" },
  { at: 30, id: "tired", name: "Tired", pace: 0.92, tone: "var(--alert)" },
  { at: 10, id: "worn", name: "Worn out", pace: 0.78, tone: "var(--alert)" },
  { at: 1, id: "empty", name: "Running on empty", pace: 0.62, tone: "var(--loss)" },
  { at: 0, id: "spent", name: "Lethargic", pace: 0.42, tone: "var(--loss)" }
];
function energyTier(energy) {
  let e = Math.max(0, Math.min(100, energy ?? 100));
  return ENERGY_TIERS.find((t) => e >= t.at) ?? ENERGY_TIERS[ENERGY_TIERS.length - 1];
}
function energyCost(id) {
  return ACTIVITIES.find((a) => a.id === id)?.energy ?? ACTIVITY_ENERGY_COST;
}
// The one place that decides whether you have anything left in the tank. Growth
// actions call it too, so a day of scrubbing really does cost you the renovation.
function canSpendEnergy(s, cost) {
  let e = s.energy ?? 0;
  return e <= 0 ? { ok: false, why: "You are running on fumes. Sit down, or buy something from the machine." } : e < cost ? { ok: false, why: `Not enough left in you \u2014 needs ${cost} energy, you have ${Math.round(e)}` } : { ok: true };
}
function canDoActivity(s, id) {
  if (s.activitiesDone.includes(id)) return { ok: false, why: "Already done this month" };
  return canSpendEnergy(s, energyCost(id));
}
function doActivity(e, id) {
  let check = canDoActivity(e, id);
  if (!check.ok) return { state: e, line: check.why };
  let next = {
    ...e,
    roster: e.roster.map((m) => ({ ...m })),
    plan: { ...e.plan },
    log: [...e.log],
    ap: Math.min(AP_CAP, e.ap + 1),
    activitiesDone: [...e.activitiesDone, id]
  }, line = "";
  if (id === "serve") next.plan.repDelta += 1, next.plan.loyaltyDelta += 3, line = "\u{1F4AA} You worked the front yourself. A few faces will be back because of it. (+1 AP)";
  else if (id === "clean") next.condition = clamp(next.condition + 14, 0, 100), line = "\u{1F9FD} You scrubbed, tightened, and oiled. The place runs like it did on day one. (+1 AP)";
  else if (id === "help") next.roster = next.roster.map((m) => ({ ...m, morale: clamp(m.morale + 5, 0, 100) })), next.plan.moraleDelta += 4, line = "\u{1F91D} You rolled your sleeves up next to the team. They clocked it. (+1 AP)";
  else if (id === "books") next.plan.cogsMult *= 0.985, line = "\u{1F9FE} Two hours in the ledgers found waste nobody was watching. (+1 AP)";
  else if (id === "scout") {
    next.plan.demandMult *= 1.01;
    let rivals = e.competitors;
    line = rivals.length ? `\u{1F575}\uFE0F You walked past ${rivals[0].name} and price-checked everything. They are ${STANCE_DESC[rivals[0].stance]}. ${rivals.length > 1 ? `${rivals.length} rivals in play.` : ""} (+1 AP)` : "\u{1F575}\uFE0F You walked main street end to end. Quiet out there \u2014 the market is yours for now. (+1 AP)";
  } else id === "network" && (next.plan.repDelta += 1, next.plan.loyaltyDelta += 2, line = "\u{1F91D} An hour at the market square shaking hands. A few of them will come by. (+1 AP)");
  return next.log.push(line), { state: moveEnergy(next, -energyCost(id), ACTIVITIES.find((a) => a.id === id)?.label(e.business) ?? "Worked the shop"), line };
}
function canTakeBreak(s) {
  return managerOf(s) ? (s.cooldowns["take-break"] ?? 0) > 0 ? { ok: false, why: "You just got back \u2014 give it a couple of months" } : s.energy >= 85 ? { ok: false, why: "You're fresh \u2014 save the getaway" } : { ok: true } : { ok: false, why: "You need a manager before you can step away" };
}
function takeBreak(s) {
  if (!canTakeBreak(s).ok) return s;
  let mgr = managerOf(s), dip = Math.max(0, 0.05 - (mgr.skill - 3) * 0.02);
  return {
    ...moveEnergy(s, 100 - (s.energy ?? 0), "A month away"),
    cooldowns: { ...s.cooldowns, "take-break": 3 },
    effects: [
      ...s.effects,
      {
        id: "owner-break",
        label: `${mgr.name} ran the shop while you rested`,
        monthsLeft: 1,
        demandMult: 1 - dip,
        cogsMult: 1,
        good: true
      }
    ],
    log: [...s.log, `\u{1F334} You took a real week off. ${mgr.name} kept the lights on.`]
  };
}
function ventureMonthly(v, t, r = Math.random) {
  let monthsOpen = t.month - v.openedMonth;
  if (monthsOpen <= 0) return 0;
  let ramp = Math.min(1, monthsOpen / 3), base = (700 + v.managerSkill * 550) * t.macro.cpi, swing = (t.macro.confidence - 0.95) * 5e3, noise = (r() - 0.45) * 1400;
  return Math.round((base + swing + noise) * ramp);
}
// What an inspector would actually write down in THIS shop, today.
// State-driven findings come first, so a tired, understaffed place gets told
// about the tired, understaffed things; the rest fill from the trade's usuals.
var VEGA_TRADE = {
  restaurant: [
    "Cold line is reading four degrees warm. That gasket is perished.",
    "None of the prepped containers in the back are date-labelled.",
    "The handwash sink by the pass is being used as a dump sink.",
    "Chemicals are shelved above the dry goods.",
    "Your probe thermometer has not been calibrated this year."
  ],
  coffee: [
    "Milk is sitting out on the bar between rushes instead of under the counter.",
    "The ice well scoop is being left in the ice.",
    "No date labels on the syrups once they are opened.",
    "The handwash sink is blocked by a stack of cases.",
    "Nobody on shift could tell me where the sanitiser test strips are."
  ],
  bakery: [
    "Allergen labelling on the counter trays is incomplete. Nuts are the one that bites.",
    "Flour bins are not sealed overnight.",
    "The proofer door seal is split.",
    "Cooling racks are stored where the mop goes past them.",
    "No date labels on the fillings in the walk-in."
  ],
  convenience: [
    "Three items past their date still on the shelf, front row.",
    "The chiller is reading warm and there is no temperature log at all.",
    "Cleaning chemicals are racked above open food.",
    "Your fire exit is blocked by stock.",
    "Tobacco and age-restricted stock is not logged the way the law wants it."
  ],
  barber: [
    "Clipper guards are going back on the hook without barbicide.",
    "There is no sharps container at the back station.",
    "The autoclave log has not been signed in three weeks.",
    "Neck strips are being reused between chairs.",
    "Towels are going from the dryer straight onto the counter."
  ]
};
function vegaFindings(e, r = Math.random) {
  let out = [];
  if (e.condition < 50) out.push("The floor tile inside the door is lifting. That is a trip hazard and a claim.");
  if (e.condition < 35) out.push("Extraction has not been properly degreased this year. I can see it from here.");
  if (e.morale < 45) out.push("Nobody on shift could tell me who is actually responsible for opening checks.");
  if (e.staff <= 1 && e.business !== "barber") out.push("One person cannot cover the counter and the back safely. That is how people get hurt.");
  let pool = (VEGA_TRADE[e.business] ?? VEGA_TRADE.convenience).slice();
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  return out.slice(0, 3);
}
var FIRST = [
  "Dre",
  "Kwame",
  "Tone",
  "Reggie",
  "Sol",
  "Nas",
  "Papi",
  "Rico",
  "Trey",
  "Ced",
  "Boogie",
  "Marv",
  "Jules",
  "Sef",
  "Ova",
  "Quan"
], seq = 0, uid = () => `bb-${Date.now().toString(36)}-${seq++}`;
function makeBarber(partial = {}, r = Math.random) {
  let t = partial.skill ?? 1 + Math.floor(r() * 4);
  return {
    id: uid(),
    name: FIRST[Math.floor(r() * FIRST.length)],
    skill: t,
    clientele: partial.clientele ?? Math.floor(r() * 12),
    monthsHeld: 0,
    reliability: partial.reliability ?? 30 + Math.floor(r() * 50),
    rentOwed: 0,
    ...partial
  };
}
function rollApplicants(e, count = 1, r = Math.random) {
  let out = [];
  for (let i = 0; i < count; i++) {
    let b = makeBarber({}, r), pitches = [
      `${b.clientele} heads that follow me. I just need a chair.`,
      "Between shops right now. Can start Monday.",
      "My old spot raised rent. I cut clean, ask anybody.",
      "Building my book. Give me a mirror and I'll fill it.",
      "I keep my station spotless and I pay on the first."
    ];
    out.push({ ...b, pitch: pitches[Math.floor(r() * pitches.length)] });
  }
  return out;
}
function chairRent(s) {
  let tier = 1 + (s.storeTier - 1) * 0.25, condition = 0.85 + s.condition / 100 * 0.3, rep = 0.85 + s.reputation / 100 * 0.35,
    // a chair is worth what the barber in it can charge, so it tracks the area
    area = localTicketMult(businessOf("barber"), locationOf(s.location));
  return Math.round(420 * area * tier * condition * rep * s.macro.cpi);
}
function churnChance(b, t) {
  let green = Math.max(0, 3 - b.monthsHeld) * 0.11, rootedness = Math.min(0.28, b.clientele * 6e-3), unreliable = (100 - b.reliability) / 100 * 0.14, shabby = t.condition < 45 ? 0.09 : 0, quiet = t.reputation < 40 ? 0.06 : 0;
  return Math.max(0.02, green + unreliable + shabby + quiet - rootedness);
}
function settleBarberMonth(e, walkInsPerMonth, r = Math.random) {
  let log = [], rent = chairRent(e), working = e.ownerChair ? e.barbers.length + 1 : e.barbers.length, result = { rentCollected: 0, unpaid: 0, ownerCuts: 0, walkInsServed: 0, left: [], newRegulars: 0 }, servable = Math.min(walkInsPerMonth, working * 170);
  result.walkInsServed = Math.round(servable);
  let perBarber = working > 0 ? servable / working : 0, barbers = e.barbers.map((b) => ({ ...b }));
  for (let b of barbers) r() * 100 < b.reliability + 25 ? (result.rentCollected += rent, b.rentOwed = 0, b.reliability = Math.min(100, b.reliability + 2)) : (result.unpaid += rent, b.rentOwed += rent, b.reliability = Math.max(0, b.reliability - 8), log.push(`\u{1F4B8} ${b.name} came up short on chair rent this month.`));
  for (let f of barbers) {
    let converted = perBarber * (0.05 + f.skill * 0.02) * (e.reputation / 100) * loyaltyRamp(businessOf("barber"), locationOf(e.location), (e.month ?? 0) + 1);
    f.clientele = Math.round(f.clientele + converted), result.newRegulars += Math.round(converted), f.monthsHeld += 1;
  }
  if (e.ownerChair) {
    let barberBiz = businessOf("barber"),
      ticket = barberBiz.baseTicket * localTicketMult(barberBiz, locationOf(e.location)) * e.macro.cpi;
    result.ownerCuts = Math.round(perBarber * ticket);
  }
  let staying = [];
  for (let f of barbers) r() < churnChance(f, e) ? (result.left.push(f.name), log.push(f.monthsHeld <= 2 ? `\u{1F6AA} ${f.name} cleared out their station after ${f.monthsHeld} month${f.monthsHeld === 1 ? "" : "s"}. Barely warmed the seat.` : `\u{1F6AA} ${f.name} left after ${f.monthsHeld} months and took ${f.clientele} regulars with them.`)) : staying.push(f);
  result.rentCollected > 0 && log.push(`\u{1F488} Chair rent collected: $${result.rentCollected.toLocaleString()} from ${barbers.length - result.left.length + result.left.length} chair${barbers.length === 1 ? "" : "s"}.`);
  let empty = Math.max(0, e.chairs - staying.length);
  return empty > 0 && log.push(`\u{1FA91} ${empty} chair${empty === 1 ? "" : "s"} sitting empty \u2014 that's $${(empty * rent).toLocaleString()} you didn't earn.`), { barbers: staying, result, log };
}
var clamp2 = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), SAVE_VERSION = 10;
var RUN_LENGTHS = [
  { id: "quick", name: "Quick", months: 6, minutes: 12, blurb: "Half a year. Enough to find out whether the idea works." },
  { id: "standard", name: "Standard", months: 12, minutes: 16, blurb: "A full year, and the lease renewal at the end of it." },
  { id: "full", name: "Full", months: 24, minutes: 20, blurb: "Two years. The whole arc, every season twice." }
];
function runLengthOf(id) {
  return RUN_LENGTHS.find((r) => r.id === id) ?? RUN_LENGTHS[2];
}
function runHours(r) {
  let mins = r.months * r.minutes;
  if (mins < 90) return `~${Math.round(mins / 5) * 5} min`;
  let half = Math.round(mins / 30) / 2;
  return `~${half % 1 ? half.toFixed(1) : half} hr`;
}
function freshState(business, location, o = "", A = { skin: 0, hair: 0, hairColor: 0 }, lengthId = "full", seed = newSeed()) {
  let biz = businessOf(business), loc = locationOf(location), startingStaff = Math.max(1, Math.round(biz.baseCapacityPerDay / biz.custPerStaffPerDay));
  return {
    seed, roster: buildRoster(startingStaff, 0, rng({ seed, month: 0 }, "roster")),
    unattendedStreak: 0,
    energy: 100,
    ap: 0,
    condition: 90,
    activitiesDone: [],
    errandsDone: [],
    ventures: [],
    chairs: business === "barber" ? 3 : 0,
    barbers: [],
    ownerChair: business === "barber",
    chairApplicants: [],
    ownerName: o,
    avatar: A,
    business,
    location,
    month: 0,
    maxMonths: runLengthOf(lengthId).months,
    monthMs: runLengthOf(lengthId).minutes * 60 * 1e3,
    runLength: lengthId,
    cash: STARTING_CASH,
    stock: null,
    loan: 0,
    interestRate: STARTING_RATE,
    reputation: 50,
    fatigue: 0,
    morale: 70,
    loyalty: 0,
    priceLevel: "standard",
    priceMonth: -1,
    marketingTier: "none",
    staff: startingStaff,
    storeTier: 1,
    productLines: 0,
    macro: newMacro(),
    competitors: [],
    effects: [],
    rentCurrent: Math.round(loc.rent * biz.rentMult),
    leaseMonthsLeft: LEASE_TERM,
    quarterProfit: 0,
    inspectionDue: false,
    supplierDealMonths: 0,
    pendingChoice: null,
    cooldowns: {},
    choiceStats: { bold: 0, steady: 0, thrifty: 0 },
    renovationMonthsLeft: 0,
    chains: [],
    plan: {
      demandMult: 1,
      cogsMult: 1,
      repDelta: 0,
      moraleDelta: 0,
      fatigueDelta: 0,
      loyaltyDelta: 0,
      decisionsMade: 0
    },
    currentCards: [],
    completedCards: [],
    monthIntro: "",
    monthStory: [],
    activeMs: 0,
    pickMeUps: {},
    restedThisMonth: 0,
    crashDebt: 0,
    energyLog: [],
    lastPlayedAt: Date.now(),
    awayRecap: null,
    history: [],
    log: [`Opened a ${biz.name.toLowerCase()} in ${loc.name}. Good luck!`],
    gameOver: false,
    bankrupt: false,
    saveVersion: SAVE_VERSION
  };
}
// Everything a finished run leaves for the next one. Each is a head start of a
// few minutes' work, never a shortcut past a decision.
function applyCarry(st) {
  let have = carriedNow().map((c2) => c2.id), out = { ...st, carried: have };
  if (!have.length) return out;
  have.includes("name") && (out.reputation = 55);
  have.includes("float") && (out.cash += 2500);
  have.includes("contact") && (out.supplierDealMonths = 2);
  if (have.includes("second") && st.business !== "barber") {
    let mgr = genStaff("manager", 2, rng(st, "carry"), st.roster.map((p) => p.name));
    out.staff = st.staff + 1, out.roster = [...st.roster, mgr];
  }
  have.includes("stamina") && (out.ap = 3);
  return out.log = [...out.log, `\u{1F9F3} You did not start from nothing: ${carriedNow().map((c2) => c2.name.toLowerCase()).join(", ")}.`], out;
}
function launchProductLine(s) {
  let biz = businessOf(s.business), cost = Math.round(biz.productLineCost * s.macro.cpi);
  return s.productLines >= MAX_PRODUCT_LINES || s.cash < cost ? s : {
    ...s,
    cash: s.cash - cost,
    productLines: s.productLines + 1,
    fatigue: clamp2(s.fatigue - 35, 0, 100),
    log: [
      ...s.log,
      `\u{1F195} Launched a new product line for $${cost.toLocaleString()}. Regulars are excited again.`
    ]
  };
}
var RENO_MONTHS = 2, RENO_WAGE_SHARE = 0.4;
var isClosedForReno = (s) => (s?.renovationMonthsLeft ?? 0) > 0;
function renovate(s) {
  let biz = businessOf(s.business), cost = Math.round(biz.renovationCost * s.macro.cpi);
  return s.storeTier >= MAX_STORE_TIER || s.cash < cost || s.renovationMonthsLeft > 0 ? s : {
    ...s,
    cash: s.cash - cost,
    renovationMonthsLeft: RENO_MONTHS,
    effects: [
      ...s.effects,
      {
        id: "construction",
        label: "Closed for renovation",
        monthsLeft: RENO_MONTHS,
        demandMult: 1,
        cogsMult: 1,
        good: false
      }
    ],
    log: [
      ...s.log,
      `\u{1F528} Renovation started \u2014 $${cost.toLocaleString()} down, and the doors close for ${RENO_MONTHS} months.`
    ]
  };
}
function borrow(s) {
  return s.loan + LOAN_STEP > LOAN_CAP ? s : {
    ...s,
    loan: s.loan + LOAN_STEP,
    cash: s.cash + LOAN_STEP,
    log: [
      ...s.log,
      `\u{1F3E6} Borrowed $${LOAN_STEP.toLocaleString()} at ${s.interestRate.toFixed(1)}% APR.`
    ]
  };
}
function repay(s) {
  let amount = Math.min(LOAN_STEP, s.loan);
  return amount <= 0 || s.cash < amount ? s : {
    ...s,
    loan: s.loan - amount,
    cash: s.cash - amount,
    log: [...s.log, `\u{1F3E6} Repaid $${amount.toLocaleString()} of the loan.`]
  };
}
function payStaffBonus(s) {
  let cost = Math.round(s.staff * STAFF_BONUS_PER_HEAD * s.macro.cpi);
  return s.cash < cost || s.morale >= 95 ? s : {
    ...s,
    cash: s.cash - cost,
    morale: clamp2(s.morale + 14, 0, 100),
    log: [...s.log, `\u{1F49D} Paid a $${cost.toLocaleString()} staff bonus. Morale is up.`]
  };
}
function endMonth(prev) {
  let R = (p) => rng(prev, p), rIgnored = R("ignored"), rSkill = R("skill");
  let biz = businessOf(prev.business), loc = locationOf(prev.location), A = {
    ...prev,
    effects: prev.effects.map((e) => ({ ...e })),
    competitors: prev.competitors.map((c2) => ({ ...c2 })),
    roster: prev.roster.map((m) => ({ ...m })),
    ventures: [...prev.ventures],
    log: [...prev.log]
  }, month = A.month + 1, eventLabels = [], headlines = [], plan = A.plan, unattended = plan.decisionsMade === 0 && !isClosedForReno(A);
  // Not deciding is a decision. Anyone still waiting when Priya closes the books
  // took the answer they got: silence. The chance they were holding goes with them,
  // and often something is left behind that costs you later.
  let stillWaiting = (A.currentCards ?? []).filter((c, i) => c && !A.completedCards.includes(i));
  if (stillWaiting.length) {
    for (let c of stillWaiting) {
      let who = CAST[c.speaker === "narrator" ? "manager" : c.speaker]?.name ?? "Someone";
      A.log.push(`\u23F3 ${who} never got an answer about "${c.title}". That one is gone.`);
      let fx = c.ignored;
      fx?.repDelta && (A.reputation = clamp2(A.reputation + fx.repDelta, 0, 100));
      fx?.moraleDelta && (A.morale = clamp2(A.morale + fx.moraleDelta, 0, 100));
      fx?.lingering && rIgnored() < (fx.chance ?? 0.5) && (A.effects.push({ ...fx.lingering }), A.log.push(`\u26A0\uFE0F ${fx.lingering.label} \u2014 because nobody dealt with it.`));
      !fx && rIgnored() < 0.3 && A.effects.push({
        id: "dropped-ball",
        label: "A dropped ball",
        monthsLeft: 2,
        demandMult: 0.97,
        cogsMult: 1,
        good: false
      });
    }
    A.reputation = clamp2(A.reputation - 1.5 * stillWaiting.length, 0, 100);
    A.morale = clamp2(A.morale - 2 * stillWaiting.length, 0, 100);
    stillWaiting.length > 1 && A.log.push(`\u{1F4C9} ${stillWaiting.length} people waited on you this month and got nothing. Word gets around.`);
  }
  A.reputation = clamp2(A.reputation + plan.repDelta, 0, 100), A.morale = clamp2(A.morale + plan.moraleDelta, 0, 100), A.fatigue = clamp2(A.fatigue + plan.fatigueDelta, 0, 100), A.loyalty = Math.max(0, A.loyalty + plan.loyaltyDelta);
  let planDemandMult = plan.demandMult, planCogsMult = plan.cogsMult;
  if (unattended) {
    let mgr = managerOf(A), streak = (A.unattendedStreak ?? 0) + 1;
    if (A.unattendedStreak = streak, mgr) {
      let drift = Math.min(0.3, Math.max(5e-3, 0.045 - mgr.skill * 8e-3) + 0.03 * (streak - 1));
      planDemandMult *= 1 - drift, A.morale = clamp2(A.morale - 1.5 * (streak - 1), 0, 100), A.condition = clamp2(A.condition - 2 * (streak - 1), 0, 100), A.log.push(streak <= 1 ? `\u{1F9ED} ${mgr.name} ran the month without you. Steady hands.` : `\u{1F4C9} ${mgr.name} kept the lights on, but that's month ${streak} without you \u2014 corners are getting cut.`);
    } else planDemandMult *= 0.22, planCogsMult *= 1.06, A.morale = clamp2(A.morale - 9, 0, 100), A.log.push("\u{1F6AA} Nobody came to open up. The shop sat dark most days \u2014 the bills didn't.");
  } else A.unattendedStreak = 0;
  A.roster = reconcileRoster(A, R("roster")).map((m) => ({
    ...m,
    monthsEmployed: m.monthsEmployed + 1,
    morale: clamp2(m.morale + (A.morale - m.morale) * 0.25, 0, 100),
    skill: m.hustle >= 65 && m.skill < 5 && rSkill() < 0.09 ? m.skill + 1 : m.skill
  }));
  let macroStep = stepMacro(A.macro, R("macro"));
  A.macro = macroStep.macro, macroStep.headline && (headlines.push(macroStep.headline), A.log.push(macroStep.headline));
  let cpi = A.macro.cpi;
  if (A.interestRate = clamp2(A.interestRate + (A.macro.rateAnchor - A.interestRate) * 0.18 + (R("rate")() - 0.5) * 0.5, 2, 14), A.inspectionDue) {
    A.inspectionDue = false;
    let prevRecord = A.history[A.history.length - 1];
    if ((!prevRecord || A.staff >= Math.ceil(prevRecord.customers / 30 / biz.custPerStaffPerDay)) && A.fatigue < 70 && A.morale >= 40) {
      A.reputation = clamp2(A.reputation + 4, 0, 100);
      let line = "\u{1F4CB} \u2705 You passed the health inspection with flying colors. (+4 reputation)";
      headlines.push(line), A.log.push(line), eventLabels.push(line);
    } else {
      let fine = Math.round(2500 * cpi);
      A.cash -= fine, A.reputation = clamp2(A.reputation - 10, 0, 100), A.effects.push({
        id: "failed-inspection",
        label: "Failed inspection",
        monthsLeft: 2,
        demandMult: 0.85,
        cogsMult: 1,
        good: false
      });
      let Ce = `\u{1F4CB} \u274C You failed the health inspection: $${fine.toLocaleString()} fine and the report is public.`;
      headlines.push(Ce), A.log.push(Ce), eventLabels.push(Ce);
    }
  }
  let ev = maybeRollEvent(A, R("event")), eventHeadline = null, eventGood = true;
  ev && (eventHeadline = ev.headline, eventGood = ev.good, eventLabels.push(ev.headline), ev.effect && A.effects.push({ ...ev.effect }), ev.repDelta && (A.reputation = clamp2(A.reputation + ev.repDelta, 0, 100)), ev.cashDelta && (A.cash += ev.cashDelta), ev.rateDelta && (A.interestRate = clamp2(A.interestRate + ev.rateDelta, 2, 14)), ev.conditionDelta && (A.condition = clamp2(A.condition + ev.conditionDelta, 0, 100)), ev.armsInspection && (A.inspectionDue = true), ev.choice && (A.pendingChoice = ev.choice), A.log.push(eventHeadline));
  let lastRec = A.history[A.history.length - 1], recentMargin = lastRec && lastRec.revenue > 0 ? lastRec.profit / lastRec.revenue : 0.1, comp = stepCompetitors(A, recentMargin, R("rivals"));
  A.competitors = comp.competitors, comp.headlines.forEach((h) => {
    headlines.push(h), A.log.push(h);
  });
  // The shelf you walked into this month is the one last month's cash paid for.
  // Target is a month's worth of what you actually sold, scaled by how many days
  // of goods this trade has to carry. Short shelf, short month.
  let prevRec = A.history[A.history.length - 1],
    stockTarget = Math.max(0, Math.round((prevRec ? prevRec.cogs : 0) * biz.stockDays / 30));
  A.stock == null && (A.stock = stockTarget);
  let stockFill = stockTarget > 0 ? clamp2(A.stock / stockTarget, 0, 1) : 1,
    stockMult = stockTarget > 0 ? 0.15 + 0.85 * Math.pow(stockFill, 0.8) : 1;
  let traffic = loc.footTrafficPerDay * Math.pow(1 + loc.growthPerMonth, month), calMonth = (month - 1 + 2) % 12 + 1, seasonality = 1 + biz.seasonalAmp * Math.cos((calMonth - biz.peakMonth) % 12 / 12 * Math.PI * 2), repMult = 0.6 + A.reputation / 100 * 0.8, priceMult = priceLevelOf(A.priceLevel).mult, mkt = MARKETING_TIERS.find((m) => m.id === A.marketingTier), eventMult = A.effects.reduce((m, e) => m * e.demandMult, 1), productMult = 1 + A.productLines * 0.04, conditionMult = A.condition >= 40 ? 1 : 1 - (40 - A.condition) * 4e-3, walkInPerDay = 0, segmentDemand = {};
  for (let seg of SEGMENTS) {
    let base = traffic * loc.segmentMix[seg.id] * biz.capture * biz.affinity[seg.id], priceResponse = Math.pow(priceMult, -seg.priceElasticity), marketingResponse = 1 + mkt.boost * seg.marketingResponse, fatiguePenalty = 1 - A.fatigue / 100 * 0.5 * seg.fatigueSensitivity, d = base * priceResponse * marketingResponse * Math.max(0.1, fatiguePenalty) * repMult * A.macro.confidence * eventMult * productMult * seasonality * planDemandMult * conditionMult;
    segmentDemand[seg.id] = d, walkInPerDay += d;
  }
  walkInPerDay *= comp.playerShare;
  let shut = isClosedForReno(A);
  let loyalPerDay = A.loyalty * 3 / 30 * (1 - A.fatigue / 100 * 0.3) * A.macro.confidence, demandPerDay = shut ? 0 : walkInPerDay + loyalPerDay, capacity = biz.baseCapacityPerDay * TIER_CAPACITY_MULT[A.storeTier - 1] * (A.pavementLicence ? 1.12 : 1), served = Math.min(demandPerDay, capacity) * stockMult, lostToCapacity = Math.max(0, demandPerDay - capacity), staffNeeded = Math.max(1, Math.ceil(served / biz.custPerStaffPerDay)), staffRatio = A.staff / staffNeeded;
  shut ? (A.morale = clamp2(A.morale - 3, 0, 100), A.log.push("\u{1F6A7} Closed all month. The crew that stayed spent it under dust sheets.")) : staffRatio >= 1 ? (A.morale = clamp2(A.morale + 2, 0, 100), A.reputation = clamp2(A.reputation + 1, 0, 100)) : staffRatio >= 0.75 ? (A.morale = clamp2(A.morale - 6, 0, 100), A.reputation = clamp2(A.reputation - 1, 0, 100), A.log.push("\u26A0\uFE0F Slightly understaffed \u2014 the team is stretched.")) : (A.morale = clamp2(A.morale - 12, 0, 100), A.reputation = clamp2(A.reputation - 3, 0, 100), A.log.push("\u{1F6A8} Badly understaffed \u2014 long waits and a burned-out team."));
  shut || stepWants(A, R("wants"));
  let serviceMult = 0.75 + A.morale / 100 * 0.3, unhappiest = A.roster.filter((m) => m.role !== "manager").sort((a, b) => a.morale - b.morale)[0];
  if (unhappiest && unhappiest.morale < 32 && A.staff > 1 && R("quit")() < 0.35) {
    A.staff -= 1, A.roster = A.roster.filter((m) => m.id !== unhappiest.id);
    let y = `\u{1F44B} ${unhappiest.name} quit after ${unhappiest.monthsEmployed} months. You saw it coming \u2014 and didn't move.`;
    headlines.push(y), A.log.push(y);
  }
  if (stockFill < 0.95) {
    A.reputation = clamp2(A.reputation - (1 - stockFill) * 6, 0, 100);
    let y = stockFill < 0.5
      ? `\u{1F4E6} Half-empty shelves all month \u2014 you couldn't afford to restock, so you couldn't sell.`
      : `\u{1F4E6} You ran thin on stock and turned trade away. Restocking takes cash you didn't have.`;
    headlines.push(y), A.log.push(y);
  }
  let wear = 2 + served / capacity * 4, prevCondition = A.condition;
  A.condition = clamp2(A.condition - wear, 0, 100), prevCondition >= 40 && A.condition < 40 ? A.log.push("\u{1F529} The place is starting to look \u2014 and run \u2014 tired. Customers notice.") : prevCondition >= 20 && A.condition < 20 && A.log.push("\u26A0\uFE0F Equipment is overdue for real maintenance. Something is going to give."), lostToCapacity > capacity * 0.15 && (A.reputation = clamp2(A.reputation - 2, 0, 100), A.log.push("\u{1F6B6} You turned away crowds at the door \u2014 the store is at capacity."));
  let customersPerDay = served * serviceMult, customers2 = Math.round(customersPerDay * 30), walkInServed = Math.max(0, customersPerDay - loyalPerDay * serviceMult), totalSegDemand = Object.values(segmentDemand).reduce((a, b) => a + b, 0) || 1, eo = SEGMENTS.map((seg) => ({
    id: seg.id,
    customers: Math.round(segmentDemand[seg.id] / totalSegDemand * walkInServed * 30)
  })), satisfaction = A.morale / 100 * 0.5 + A.reputation / 100 * 0.5, newRegulars = 0;
  for (let y of SEGMENTS) {
    let segServed = segmentDemand[y.id] / totalSegDemand * walkInServed * 30;
    newRegulars += segServed * y.loyaltyRate * satisfaction;
  }
  newRegulars *= loyaltyRamp(biz, loc, month);
  let badPress = A.effects.some((e) => !e.good && e.demandMult < 1), churnRate = 0.03 + A.fatigue / 100 * 0.06 + (badPress ? 0.05 : 0);
  A.loyalty = clamp2(A.loyalty + newRegulars - A.loyalty * churnRate, 0, loc.populationCap);
  let ticket = biz.baseTicket * localTicketMult(biz, loc) * priceMult * (1 + A.productLines * 0.06) * cpi, supplierDiscount = A.supplierDealMonths > 0 ? 0.92 : 1, cogsMult = A.effects.reduce((m, e) => m * e.cogsMult, 1) * supplierDiscount * planCogsMult, managerCount = A.roster.filter((m) => m.role === "manager").length, isBarber = A.business === "barber", revenue, cogs, wages;
  if (isBarber) {
    let settle2 = shut ? { barbers: A.barbers.map((b) => ({ ...b })), log: ["\u{1F6A7} The chairs sat empty all month \u2014 no rent collected while you were closed."], result: { rentCollected: 0, unpaid: 0, ownerCuts: 0, walkInsServed: 0, left: [], newRegulars: 0 } } : settleBarberMonth(A, customers2, R("chairs"));
    A.barbers = settle2.barbers, settle2.log.forEach((l) => {
      A.log.push(l), headlines.push(l);
    }), revenue = settle2.result.rentCollected + settle2.result.ownerCuts, cogs = settle2.result.ownerCuts * 0.08 * cogsMult, wages = Math.round(managerCount * MANAGER_WAGE_PREMIUM * biz.wagePerStaff * loc.wageMult * cpi), A.loyalty = A.barbers.reduce((a, b) => a + b.clientele, 0), !shut && A.ownerChair && logEnergy(A, -10, "Worked your own chair");
    let applicants = rollApplicants(A, Math.max(0, A.chairs - A.barbers.length) > 0 ? 1 + (R("applicant-count")() < 0.4 ? 1 : 0) : 0, R("applicants"));
    A.chairApplicants = applicants, applicants.length && A.log.push(`\u{1F488} ${applicants.length === 1 ? "A barber is" : `${applicants.length} barbers are`} asking about a chair.`);
  } else revenue = customers2 * ticket, cogs = revenue * biz.cogsRate * cogsMult, wages = Math.round((A.staff + managerCount * MANAGER_WAGE_PREMIUM) * biz.wagePerStaff * loc.wageMult * cpi * (shut ? RENO_WAGE_SHARE : 1));
  let overhead = Math.round(A.rentCurrent * 0.22 + (isBarber ? A.chairs * 90 : A.staff * 130) * cpi + revenue * 0.015), marketingCost = Math.round(mkt.cost * cpi), interestPaid = A.loan * A.interestRate / 100 / 12;
  if (A.leaseMonthsLeft -= 1, A.leaseMonthsLeft <= 0) {
    let newRent = Math.round(loc.rent * biz.rentMult * cpi), pct = (newRent - A.rentCurrent) / A.rentCurrent * 100, Ce = `\u{1F3E0} Lease renewed: rent is now $${newRent.toLocaleString()}/mo (${pct >= 0 ? "+" : ""}${pct.toFixed(0)}%).`;
    headlines.push(Ce), A.log.push(Ce), A.rentCurrent = newRent, A.leaseMonthsLeft = LEASE_TERM;
  }
  let rent = A.rentCurrent, waste = Math.round(A.stock * biz.spoilRate),
    preTaxProfit = revenue - cogs - waste - rent - wages - overhead - marketingCost - interestPaid;
  A.quarterProfit += preTaxProfit;
  let taxes = 0;
  month % 3 === 0 && (A.quarterProfit > 0 && (taxes = A.quarterProfit * TAX_RATE, A.log.push(`\u{1F9FE} Quarterly taxes: $${Math.round(taxes).toLocaleString()}.`)), A.quarterProfit = 0);
  let profit = preTaxProfit - taxes;
  // Goods are paid for when you buy them, not when you sell them, so the month's
  // cash is profit with the stock movement added back and the restock bill taken out.
  // Selling more means buying more: growth eats cash before it pays any.
  let firstMonth = !prevRec,
    nextTarget = Math.max(0, Math.round(cogs * biz.stockDays / 30)),
    cashIfNoStock = A.cash + profit + cogs + waste,
    // Nobody rebuilds a thin shelf in one go, and nobody spends the rent money
    // on stock. You top up what you sold, close part of the gap, and keep a
    // float back for the bills.
    reserve = firstMonth ? 0 : (rent + wages) * 0.5,
    wantStock = firstMonth ? cogs : cogs + waste + Math.max(0, nextTarget - A.stock) * 0.4,
    keepTrading = Math.min(wantStock, cogs * 0.5),
    stockBought = Math.max(0, Math.min(wantStock, Math.max(cashIfNoStock - reserve, keepTrading)));
  // Your opening shelf came with the fit-out, so month one starts full.
  A.stock = firstMonth ? nextTarget : Math.max(0, Math.round(A.stock + stockBought - cogs - waste));
  A.cash = cashIfNoStock - stockBought;
  !firstMonth && stockBought < wantStock - 1 && A.log.push(`\u{1F4B8} You could only put $${Math.round(stockBought).toLocaleString()} of the $${Math.round(wantStock).toLocaleString()} restock on the shelf. Next month starts short.`);
  waste > 0 && waste >= cogs * 0.04 && A.log.push(`\u{1F5D1}\uFE0F $${waste.toLocaleString()} of stock went in the bin unsold.`);
  A.supplierDealMonths > 0 && (A.supplierDealMonths -= 1);
  let ventureProfit = 0;
  for (let v of A.ventures) {
    let net = ventureMonthly(v, { ...A, month }, R("venture:" + v.name));
    ventureProfit += net, net !== 0 && A.log.push(net >= 0 ? `\u{1F3EA} ${v.name} sent up $${net.toLocaleString()} \u2014 ${v.managerName} is holding it down.` : `\u{1F3EA} ${v.name} lost $${Math.abs(net).toLocaleString()} this month. ${v.managerName} is fighting the market.`);
  }
  A.cash += ventureProfit;
  let fatigueGain = A.marketingTier === "campaign" ? 2.5 : 3.5;
  let trained = A.trainedMonth === A.month,
    slept = ENERGY_REGEN_PER_MONTH + (managerOf(A) ? 5 : 0) + (trained ? 16 : 0) + Math.round(Math.max(0, 30 - A.energy) * 0.45);
  trained && A.log.push("\u{1F3CB}\uFE0F The hour at the gym paid itself back and then some. You woke up ready.");
  if (A.fatigue = clamp2(A.fatigue + fatigueGain, 0, 100), A.energy = clamp2(A.energy + slept, 0, 100), A.energy <= BURNOUT_THRESHOLD && (A.reputation = clamp2(A.reputation - 2, 0, 100), A.morale = clamp2(A.morale - 3, 0, 100), A.log.push("\u{1F975} You're burned out \u2014 short with the team, sloppy with details. Take a real break.")), A.reputation = clamp2(A.reputation + (50 - A.reputation) * 0.02, 0, 100), A.effects = A.effects.map((e) => ({ ...e, monthsLeft: e.monthsLeft - 1 })).filter((e) => e.monthsLeft > 0), A.renovationMonthsLeft > 0 && (A.renovationMonthsLeft -= 1, A.renovationMonthsLeft === 0)) {
    A.storeTier = Math.min(MAX_STORE_TIER, A.storeTier + 1), A.reputation = clamp2(A.reputation + 8, 0, 100), A.fatigue = clamp2(A.fatigue - 15, 0, 100);
    let y = `\u{1F528} The renovation is finished \u2014 welcome to your tier-${A.storeTier} space. The neighborhood noticed.`;
    headlines.push(y), A.log.push(y);
  }
  let nextCooldowns = {};
  for (let [id, months] of Object.entries(A.cooldowns ?? {})) months > 1 && (nextCooldowns[id] = months - 1);
  if (A.cooldowns = nextCooldowns, A.cash < 0 && A.loan < LOAN_CAP) {
    let need = Math.min(LOAN_CAP - A.loan, Math.ceil(-A.cash / 1e3) * 1e3);
    A.loan += need, A.cash += need, A.log.push(`\u{1F198} Cash ran dry \u2014 the bank extended an emergency $${need.toLocaleString()} loan.`);
  }
  (A.cash < BANKRUPTCY_FLOOR * cpi || A.cash < 0 && A.loan >= LOAN_CAP) && (A.gameOver = true, A.bankrupt = true, A.log.push("\u{1F480} The bank called it. You are bankrupt.")), A.month = month, month >= A.maxMonths && !A.bankrupt && (A.gameOver = true);
  let record = {
    month,
    customers: customers2,
    loyalCustomers: Math.round(A.loyalty),
    lostToCapacity: Math.round(lostToCapacity * 30),
    revenue: Math.round(revenue),
    cogs: Math.round(cogs),
    waste,
    stock: A.stock,
    stockBought: Math.round(stockBought),
    rent,
    wages,
    overhead,
    marketingCost,
    interestPaid: Math.round(interestPaid),
    taxes: Math.round(taxes),
    profit: Math.round(profit),
    cash: Math.round(A.cash),
    reputation: Math.round(A.reputation),
    fatigue: Math.round(A.fatigue),
    morale: Math.round(A.morale),
    interestRate: A.interestRate,
    cpi,
    phase: A.macro.phase,
    marketShare: comp.playerShare,
    segments: eo,
    eventLabels,
    ventureProfit: Math.round(ventureProfit)
  };
  return A.history = [...A.history, record], A.plan = {
    demandMult: 1,
    cogsMult: 1,
    repDelta: 0,
    moraleDelta: 0,
    fatigueDelta: 0,
    loyaltyDelta: 0,
    decisionsMade: 0
  }, A.currentCards = [], A.completedCards = [], A.monthIntro = "", A.monthStory = [], A.activeMs = 0, A.lastPlayedAt = Date.now(), A.activitiesDone = [], A.errandsDone = [], A.pickMeUps = {}, A.restedThisMonth = 0, A.energyLog = [{ label: `Slept between months${managerOf(A) ? " (your manager covered)" : ""}`, delta: slept }], A.crashDebt > 0 && (logEnergy(A, -A.crashDebt, "The cans caught up"), A.log.push(`\u{1F50B} The cans caught up with you \u2014 ${A.crashDebt} energy gone before the month even started.`), A.crashDebt >= 30 && (A.morale = clamp2(A.morale - 5, 0, 100), A.log.push("\u{1F62C} You were not easy to work for last month, and the team noticed.")), A.crashDebt = 0), { state: A, record, eventHeadline, eventGood, headlines };
}
// The bar moves with how long you had to clear it. Both the grade and the
// ladder the UI draws read this, so they cannot disagree.
function gradeScale(e) {
  return 0.45 + 0.55 * ((e?.maxMonths || DEFAULT_MONTHS) / DEFAULT_MONTHS);
}
function gradeLadder(e) {
  let scale = gradeScale(e);
  return GRADE_BANDS.map(([g, at]) => [g, Math.round(at * scale / 500) * 500]);
}
function scoreGame(e) {
  if (e.bankrupt) return {
    valuation: 0,
    grade: "D",
    summary: "The business went under. Every founder has a first failure \u2014 run it back."
  };
  let last3 = e.history.slice(-3), avgProfit = last3.reduce((a, r) => a + r.profit, 0) / Math.max(1, last3.length), repMultiple = 0.5 + e.reputation / 100, nominal = e.cash - e.loan + avgProfit * 12 * repMultiple + e.storeTier * 5e3 + e.loyalty * 40, valuation = Math.round(nominal / e.macro.cpi), grade = "D";
  for (let [g, at] of gradeLadder(e)) valuation >= at && (grade = g);
  return {
    valuation,
    grade,
    summary: {
      S: "A local legend. Investors are calling \u2014 franchise material.",
      A: "A thriving business with real momentum. Well played.",
      B: "A solid, profitable operation. Room to grow.",
      C: "You survived \u2014 barely profitable. Study your worst months.",
      D: "Still standing, but the numbers are rough. Rethink the fundamentals."
    }[grade]
  };
}
var DECISIONS_PER_MONTH = 4, COOLDOWNS = {
  "renovation-offer": 9,
  equipment: 5,
  "product-launch": 4,
  "rush-prep": 10,
  "landlord-visit": 7,
  "victor-visits": 6,
  "vega-walkthrough": 7,
  "local-critic": 9,
  "catering-order": 5,
  "mystery-shopper": 7,
  "staff-idea": 9,
  "senior-discount": 24,
  "neighbor-complaint": 7,
  partnership: 7,
  "poach-attempt": 6,
  community: 5,
  "supplier-squeeze": 5,
  "waste-audit": 5,
  "deep-clean": 4,
  "staff-conflict": 4,
  "shift-crisis": 3,
  "flash-promo": 3,
  experiment: 4,
  "price-review": 3,
  "marketing-review": 3,
  "bank-visit": 4,
  "staffing-review": 3
}, pickOne = (r, arr) => arr[Math.floor(r() * arr.length)], FLAVOR = {
  restaurant: {
    item: "menu",
    gear: "walk-in fridge",
    maker: "kitchen",
    waste: "Spoilage, over-ordering\u2026 maybe worse, I don't want to point fingers",
    supply: "produce and proteins",
    sampleLabel: "Send out a plate of the house special, on you",
    sampleReaction: "*chews slowly* \u2026That's annoyingly good. That is ANNOYINGLY good. *leaves without another word*",
    bigOrder: "An office across town wants us to cater their all-hands next Friday",
    bigOrderDone: "DONE. Delivered, devoured, applauded. That check cleared before we finished loading the van.",
    criticTell: "always order the second-cheapest entr\xE9e and sit near the window",
    mysteryCover: "their dinner",
    mysteryFindings: "four minutes before anyone greeted them, the special never offered, one wobbly table",
    readyPhrase: "Tested, tasted, priced.",
    flowNoun: "our kitchen flow"
  },
  convenience: {
    item: "shelf lineup",
    gear: "freezer bank",
    maker: "stockroom",
    waste: "Shrinkage \u2014 damaged stock, miscounts\u2026 maybe worse, I don't want to point fingers",
    supply: "wholesale stock",
    sampleLabel: "Hand him a bag of the local goods you stock",
    sampleReaction: "*turns the jar over, reads the label* \u2026Where do you FIND this stuff? That's annoyingly good sourcing. *leaves without another word*",
    bigOrder: "A construction site up the road wants a big weekly supply run \u2014 drinks, snacks, essentials \u2014 first month paid up front",
    bigOrderDone: "DONE. Three van loads, zero missed items, and the site manager already texted about next month.",
    criticTell: `they're scouting for a "best corner stores in town" listicle and always check the fridges first`,
    mysteryCover: "a full basket",
    mysteryFindings: "two mispriced shelves, nobody said hello, and a fridge light's been flickering for weeks",
    readyPhrase: "Sourced, shelved, priced.",
    flowNoun: "the restock flow"
  },
  coffee: {
    item: "drink list",
    gear: "espresso machine",
    maker: "bar",
    waste: "Stale beans, over-pulled shots, milk going off faster than the math says",
    supply: "beans and dairy",
    sampleLabel: "Pull him a flat white, on the house",
    sampleReaction: "*sips. pauses. sips again* \u2026That's annoyingly good. That is ANNOYINGLY good. *leaves without another word*",
    bigOrder: "A conference downtown wants full coffee service next Friday \u2014 urns, pastries, two baristas",
    bigOrderDone: "DONE. Four hundred cups, zero disasters, and the check cleared before the afternoon panel.",
    criticTell: `always order a plain cappuccino \u2014 apparently that's "the true test of a shop"`,
    mysteryCover: "their coffee and a pastry",
    mysteryFindings: "four minutes in line at a quiet hour, no size asked, one wobbly table",
    readyPhrase: "Tested, tasted, priced.",
    flowNoun: "the bar flow"
  },
  bakery: {
    item: "pastry case",
    gear: "main oven",
    maker: "kitchen",
    waste: "Day-olds piling up, over-proofing, flour going faster than the recipes say it should",
    supply: "flour and butter",
    sampleLabel: "Hand him a warm croissant, on the house",
    sampleReaction: "*bites. closes eyes. opens them, betrayed* \u2026That's annoyingly good. ANNOYINGLY good. *leaves without another word*",
    bigOrder: "A wedding wants a full dessert table for two hundred guests next Saturday",
    bigOrderDone: "DONE. Two hundred desserts, one standing ovation for the croquembouche, and the check cleared before the first dance.",
    criticTell: `always buy the plain croissant first \u2014 "you can't hide behind a plain croissant," apparently`,
    mysteryCover: "a pastry box",
    mysteryFindings: "the case half-empty by ten, day-olds not marked down, one wobbly table",
    readyPhrase: "Tested, tasted, priced.",
    flowNoun: "our bake schedule"
  },
  barber: {
    item: "service list",
    gear: "chair hydraulics",
    maker: "shop floor",
    waste: "Product walking off the shelf \u2014 pomade, blades, towels vanishing faster than we sell them",
    supply: "clippers, blades, and product",
    sampleLabel: "Give him a quick beard line-up, on the house",
    sampleReaction: "*checks the mirror. checks it again* \u2026That's annoyingly precise. ANNOYINGLY precise. *leaves without another word*",
    bigOrder: "A wedding party wants on-site grooming for twelve \u2014 cuts, shaves, the works \u2014 morning of the big day",
    bigOrderDone: "DONE. Twelve fresh fades, one very calm groom, and the check cleared before the ceremony started.",
    criticTell: "always book a plain classic cut, no small talk \u2014 they judge the fundamentals",
    mysteryCover: "their cut",
    mysteryFindings: "nine minutes past their booking, no product suggested after the cut, and the waiting bench wobbles",
    readyPhrase: "Practiced, timed, priced.",
    flowNoun: "the floor rotation"
  }
}, we = (n, cpi) => Math.round(n * cpi), CARDS = [
  {
    id: "waste-audit",
    category: "ops",
    weight: () => 1.2,
    build: (e) => {
  let t = FLAVOR[e.business], o = we(800, e.macro.cpi);
  return {
      id: "waste-audit",
      venue: "back",
      title: "The numbers don't add up",
      speaker: "manager",
      mood: "worried",
      lines: [
        `Boss, got a second? I've been doing the ${t.maker} counts three weeks running and they keep coming up short.`,
        `${t.waste}. It's small each week, but it compounds.`
      ],
      options: [
        {
          label: `Run a full audit ($${o.toLocaleString()})`,
          hint: "Find the leak and fix it",
          tone: "steady",
          cost: o,
          effects: { lingering: {
            id: "tight-ship",
            label: "Tight inventory",
            monthsLeft: 3,
            demandMult: 1,
            cogsMult: 0.97,
            good: true
          } },
          result: "Found it! A standing order nobody remembered placing. Two days of counting, but our costs just came down.",
          resultMood: "happy"
        },
        {
          label: "Eyeball it and move on",
          hint: "No time, no money",
          tone: "thrifty",
          effects: { lingering: {
            id: "shrinkage",
            label: "Shrinkage",
            monthsLeft: 2,
            demandMult: 1,
            cogsMult: 1.06,
            good: false
          } },
          result: "If you say so. But those gaps aren't going to close themselves\u2026",
          resultMood: "worried"
        }
      ]
    };
}
  },
  {
    id: "equipment",
    category: "ops",
    weight: (e) => e.month < 3 || e.condition >= 60 ? 0 : 0.7 + (60 - e.condition) / 40,
    build: (e, dice = Math.random) => {
  let t = FLAVOR[e.business], o = we(1400, e.macro.cpi), A = we(350, e.macro.cpi), a = dice() < 0.4;
  return {
      id: "equipment",
      venue: "back",
      title: `The ${t.gear} is making a new noise`,
      speaker: "manager",
      mood: "worried",
      lines: [
        `So\u2026 the ${t.gear}. It still works. Mostly.`,
        `But it's developed a rattle I can only describe as "on its farewell tour." Your call, boss.`
      ],
      options: [
        {
          label: `Repair it properly ($${o.toLocaleString()})`,
          hint: "Fixed is fixed",
          tone: "steady",
          cost: o,
          effects: { conditionDelta: 35 },
          result: "The tech replaced a part I can't pronounce. Listen to that. Nothing. Beautiful, expensive silence.",
          resultMood: "happy"
        },
        {
          label: `Cheap patch ($${A.toLocaleString()})`,
          hint: "Buy some time, roll the dice",
          tone: "thrifty",
          cost: A,
          effects: a ? {
            conditionDelta: 8,
            lingering: {
              id: "breakdown",
              label: "Equipment limping",
              monthsLeft: 2,
              demandMult: 0.93,
              cogsMult: 1.04,
              good: false
            }
          } : { conditionDelta: 8 },
          result: a ? "Patched it\u2026 aaand it's already rattling again. This is going to bite us, I can feel it." : "Patched it. It's quiet \u2014 for now. I'll keep an ear on it.",
          resultMood: a ? "worried" : "neutral"
        },
        {
          label: "Run it till it dies",
          hint: "Free, famous last words",
          tone: "thrifty",
          effects: { lingering: {
            id: "breakdown",
            label: "Equipment failing",
            monthsLeft: 2,
            demandMult: 0.9,
            cogsMult: 1.08,
            good: false
          } },
          result: "It died on Saturday. Mid-rush. I did what I could, boss, but everything's slower and pricier till we deal with it.",
          resultMood: "stern"
        }
      ]
    };
}
  },
  {
    id: "staff-conflict",
    category: "ops",
    weight: (e) => e.staff >= 2 ? 1 + (70 - e.morale) / 60 : 0,
    build: () => ({
      id: "staff-conflict",
      venue: "inside",
      title: "Two of your people aren't speaking",
      speaker: "manager",
      mood: "worried",
      lines: [
        "Heads up \u2014 we've got a cold war on the floor. A scheduling slight, a tone taken, nobody remembers exactly.",
        "But the silence between those two is loud enough that customers are noticing."
      ],
      options: [
        {
          label: "Sit them down together",
          hint: "An hour of awkward, then air cleared",
          energy: 8,
          tone: "steady",
          effects: { moraleDelta: 9 },
          result: "Twenty minutes of staring at shoes, then it ALL came out. They closed together tonight \u2014 laughing. Thank you.",
          resultMood: "happy"
        },
        {
          label: "Let them work it out",
          hint: "You're an owner, not a counselor",
          tone: "thrifty",
          effects: { moraleDelta: -8, demandMult: 0.97 },
          result: "They did not work it out. The chill's spreading to the whole shift now. Just so you know.",
          resultMood: "stern"
        }
      ]
    })
  },
  {
    id: "shift-crisis",
    category: "ops",
    weight: (e) => e.staff >= 2 ? 1 : 0.3,
    build: (e) => {
  let t = we(600, e.macro.cpi);
  return {
      id: "shift-crisis",
      venue: "inside",
      title: "Down a person for the week",
      speaker: "manager",
      mood: "worried",
      lines: [
        "Bad news \u2014 family emergency, we're down a person all week.",
        "Which week? The busiest one of the month. Naturally. How do you want to play it?"
      ],
      options: [
        {
          label: `Cover it with overtime ($${t.toLocaleString()})`,
          hint: "Service holds, wallet doesn't",
          tone: "steady",
          cost: t,
          effects: { moraleDelta: 4 },
          result: "The team stepped up for the extra pay. Nobody waited long all week \u2014 and they noticed you paid fair.",
          resultMood: "happy"
        },
        {
          label: "Stretch the remaining crew",
          hint: "Free, but everyone feels it",
          tone: "thrifty",
          effects: { moraleDelta: -7, demandMult: 0.95, repDelta: -2 },
          result: "We survived. Barely. Saturday's line backed up, one review mentioned the wait, and everyone went home wrecked.",
          resultMood: "stern"
        },
        {
          label: "Work the shifts yourself",
          hint: "The owner rolls up their sleeves",
          energy: 22,
          tone: "bold",
          effects: { moraleDelta: 6, fatigueDelta: -2, repDelta: 1 },
          result: `Honestly? The team loved having you on the floor. Miss June told everyone "that's the owner!" like you were famous.`,
          resultMood: "happy"
        }
      ]
    };
}
  },
  {
    id: "supplier-squeeze",
    category: "ops",
    weight: (e) => e.supplierDealMonths > 0 ? 0.3 : 1,
    build: (e, dice = Math.random) => {
  let t = FLAVOR[e.business], o = dice() < 0.5;
  return {
      id: "supplier-squeeze",
      venue: "street",
      title: "A cheaper supplier comes knocking",
      speaker: "supplier",
      mood: "happy",
      lines: [
        `Boss! Tony. Good to see you. Listen \u2014 I'll cut right to it: I can beat what you're paying on ${t.supply} by a real margin.`,
        "Same categories, faster truck. Samples are out back. They're\u2026 fine. They're FINE!"
      ],
      options: [
        {
          label: "Switch to the cheap stuff",
          hint: "Save now, risk the product",
          tone: "thrifty",
          effects: { lingering: o ? {
            id: "cheap-supply",
            label: "Cheaper supplies",
            monthsLeft: 3,
            demandMult: 1,
            cogsMult: 0.92,
            good: true
          } : {
            id: "quality-slip",
            label: "Quality slipping",
            monthsLeft: 3,
            demandMult: 0.94,
            cogsMult: 0.92,
            good: false
          } },
          result: o ? "Smart move! And hey \u2014 nobody's noticed a difference. You just got cheaper without getting worse." : `You won't regret it! \u2026Okay, small thing. Some regulars are saying it's "not the same." Give it time?`,
          resultMood: o ? "happy" : "worried"
        },
        {
          label: "Use the quote to negotiate",
          hint: "Play them against each other",
          energy: 6,
          tone: "steady",
          effects: { lingering: {
            id: "negotiated",
            label: "Negotiated rates",
            monthsLeft: 3,
            demandMult: 1,
            cogsMult: 0.975,
            good: true
          } },
          result: "Oh, you took my quote to your guy? Cold. COLD. \u2026Respect, though. That's exactly what I'd do.",
          resultMood: "neutral"
        },
        {
          label: "Stay loyal, full price",
          hint: "Quality you can trust",
          tone: "bold",
          effects: { repDelta: 1 },
          result: "Loyalty, huh. Can't argue with it \u2014 your product stays exactly what your regulars expect. Door's open if you change your mind!",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "deep-clean",
    category: "ops",
    weight: (e) => e.inspectionDue ? 2.5 : 0.8,
    build: (e) => ({
      id: "deep-clean",
      venue: "inside",
      title: "The place is looking lived-in",
      speaker: "manager",
      mood: e.inspectionDue ? "worried" : "neutral",
      lines: e.inspectionDue ? [
        "Boss. Vega's coming this month. THE inspector.",
        "And every scuff and smudge in here suddenly looks like a citation to me. Do we scrub tonight or hope for mercy?"
      ] : [
        "Not urgent, but \u2014 look at the corners. Grime creeps in slow, then all at once.",
        "The place is announcing our deferred maintenance. Deep clean means closing early one night."
      ],
      options: [
        {
          label: "Close early for a deep clean",
          hint: "Lose an evening, gleam for weeks",
          energy: 12,
          tone: "steady",
          effects: { demandMult: 0.98, repDelta: 3, fatigueDelta: -3 },
          result: "Four hours, three buckets, one pizza. Look at this place \u2014 it's REBORN. Worth every lost sale.",
          resultMood: "happy"
        },
        {
          label: "A quick wipe-down will do",
          hint: "Keep the doors open",
          tone: "thrifty",
          chain: { id: "grime-won", months: 3 },
          effects: { repDelta: e.inspectionDue ? -3 : -1 },
          result: "Hit the visible surfaces, hoped nobody looks up. \u2026Somebody always looks up, boss.",
          resultMood: "worried"
        }
      ]
    })
  },
  {
    id: "flash-promo",
    category: "growth",
    unsuited: ["convenience"],
    weight: () => 1,
    build: (e) => {
  let t = we(500, e.macro.cpi);
  return {
      id: "flash-promo",
      venue: "inside",
      title: "An empty Tuesday stares back",
      speaker: "manager",
      mood: "neutral",
      lines: [
        "Tuesday again. You could roll a bowling ball through here.",
        `I sketched out a weekday special \u2014 flyers, a little push online. About $${t.toLocaleString()} to do it right. Want to wake Tuesday up?`
      ],
      options: [
        {
          label: `Run the weekday special ($${t.toLocaleString()})`,
          hint: "Buy some buzz",
          tone: "bold",
          cost: t,
          effects: { demandMult: 1.08, fatigueDelta: 1 },
          result: "Word got around by Thursday. Tuesday has a PULSE. You should've seen lunch today.",
          resultMood: "happy"
        },
        {
          label: "Let Tuesday be Tuesday",
          hint: "Save the money",
          tone: "thrifty",
          result: "Fair enough. Tuesday remains, resolutely, Tuesday.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "partnership",
    category: "growth",
    weight: (e) => 0.8 + locationOf(e.location).segmentMix.commuters,
    build: (e) => {
  let t = we(700, e.macro.cpi);
  return {
      id: "partnership",
      venue: "street",
      title: "Marcus has a proposition",
      speaker: "neighbor",
      mood: "happy",
      lines: [
        "Hey! Marcus, from the gym around the corner. Great to finally meet the owner.",
        `Here's my pitch: my members get a little perk here, you get a stream of new faces. Costs you about $${t.toLocaleString()} to set up. My people are CREATURES of habit \u2014 win them once, they're yours.`
      ],
      options: [
        {
          label: `Sign the partnership ($${t.toLocaleString()})`,
          hint: "Three months of new faces",
          tone: "bold",
          cost: t,
          effects: { lingering: {
            id: "partnership",
            label: "Local partnership",
            monthsLeft: 3,
            demandMult: 1.06,
            cogsMult: 1,
            good: true
          } },
          result: "Deal! You'll see my six-AM crowd in here by Friday. They tip well when they've earned it, trust me.",
          resultMood: "happy"
        },
        {
          label: "Politely decline",
          hint: "Perks cost margin",
          tone: "thrifty",
          result: "No hard feelings! \u2026I'll ask across the street, then. They seem hungry for it.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "experiment",
    category: "growth",
    weight: (e) => 0.7 + e.fatigue / 80,
    build: (e, dice = Math.random) => {
  let t = FLAVOR[e.business], o = dice() < 0.75;
  return {
      id: "experiment",
      venue: "inside",
      title: "Miss June has opinions",
      speaker: "regular",
      mood: "happy",
      lines: [
        "Dear, sit down a minute. You know I love this place. You KNOW I do.",
        `But the ${t.item} hasn't changed since I started coming, and I've started noticing. A regular notices things. Try something new. Surprise me.`
      ],
      options: [
        {
          label: "Try something new this month",
          hint: "Novelty has power",
          tone: "bold",
          effects: o ? { demandMult: 1.05, fatigueDelta: -6 } : { demandMult: 0.98, repDelta: -2 },
          result: o ? "Oh, NOW you're talking. I told everyone at bridge club. Half of them are coming Thursday. You're welcome, dear." : "Hmm. Well. It was\u2026 brave. Take it off the board, dear, and we'll never speak of it again.",
          resultMood: o ? "happy" : "worried"
        },
        {
          label: "Stick to what works",
          hint: "Consistency is a brand",
          tone: "steady",
          effects: { fatigueDelta: 1 },
          result: "Suit yourself, dear. The usual, then. Same as always. Same\u2026 as\u2026 always.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "community",
    category: "growth",
    weight: (e) => 0.6 + locationOf(e.location).segmentMix.locals,
    build: (e, dice = Math.random) => {
  let t = we(500, e.macro.cpi);
  return {
      id: "community",
      venue: "inside",
      title: "The neighborhood asks",
      speaker: "regular",
      mood: "neutral",
      lines: [
        `Dear, I'm here on official business today. I'm with ${pickOne(dice, [
          "the little-league team",
          "the street fair committee",
          "the school fundraiser",
          "the neighborhood cleanup"
        ])} \u2014 don't laugh, it's very serious.`,
        `We're looking for a sponsor. $${t.toLocaleString()}, your name on the banner, and the gratitude of every family in the neighborhood. Locals remember these things. We remember everything.`
      ],
      options: [
        {
          label: `Sponsor them ($${t.toLocaleString()})`,
          hint: "Locals remember",
          tone: "steady",
          cost: t,
          effects: { repDelta: 4, loyaltyDelta: 8 },
          result: "Wonderful! I knew you were one of the good ones. Everyone will hear about this \u2014 I'll make certain of it.",
          resultMood: "happy"
        },
        {
          label: "Not this time",
          hint: "Charity begins at solvency",
          tone: "thrifty",
          result: "I see. Well. Times are hard for everyone, I'm sure. *files it away with a polite nod*",
          resultMood: "stern"
        }
      ]
    };
}
  },
  {
    id: "price-review",
    category: "growth",
    weight: () => 0.9,
    build: (e) => {
  let t = priceLevelOf(e.priceLevel), o = e.priceLevel === "budget" ? "value" : e.priceLevel === "value" ? "standard" : e.priceLevel === "standard" ? "premium" : "luxury", A = e.priceLevel === "luxury" ? "premium" : e.priceLevel === "premium" ? "standard" : e.priceLevel === "standard" ? "value" : "budget", a = [];
  return e.priceLevel !== "luxury" && a.push({
      label: `Raise prices (${o})`,
      hint: "More per sale, fewer sales \u2014 unless your name carries it",
      tone: "bold",
      action: { setPrice: o },
      chain: { id: "price-landed", months: 2 },
      result: "New numbers are live. I watched the first few customers read them\u2026 and order anyway. So far, so good.",
      resultMood: "neutral"
    }), a.push({
      label: `Hold at ${t.name.toLowerCase()}`,
      hint: "Predictability is comfortable",
      tone: "steady",
      result: "Holding. Nobody notices, which is rather the point of holding.",
      resultMood: "neutral"
    }), e.priceLevel !== "budget" && a.push({
      label: `Cut prices (${A})`,
      hint: "Chase volume, squeeze margin",
      tone: "thrifty",
      action: { setPrice: A },
      result: "Cuts are live. The penny-watchers found them within days. Your margins found them immediately.",
      resultMood: "worried"
    }), {
      id: "price-review",
      venue: "office",
      title: "Priya slides the spreadsheet over",
      speaker: "accountant",
      mood: "neutral",
      lines: [
        "So. Prices. Don't make that face \u2014 we do this every quarter.",
        `You're at ${t.name.toLowerCase()} right now. Locals will forgive a bump if they love you; commuters will walk a block to save a dollar. Question is whether the market bears more, or wants less.`
      ],
      options: a
    };
}
  },
  {
    id: "marketing-review",
    category: "growth",
    weight: () => 0.9,
    build: (e) => {
  let t = we(800, e.macro.cpi), o = we(3e3, e.macro.cpi);
  return {
      id: "marketing-review",
      venue: "office",
      title: "How loud should you be?",
      speaker: "accountant",
      mood: "neutral",
      lines: [
        "Two envelopes on my desk this morning: a media kit from the local ad network, and a quote from an actual agency.",
        `Local presence runs $${t.toLocaleString()} a month. The full campaign is $${o.toLocaleString()} \u2014 billboards, feeds, the works. Attention is for sale. How much are we buying?`
      ],
      options: [
        {
          label: `Big campaign ($${o.toLocaleString()}/mo)`,
          hint: "Billboards, feeds, the works",
          tone: "bold",
          action: { setMarketing: "campaign" },
          result: "Signed. Two weeks from now, people you've never met will know this place's name. I'll be watching whether they show up.",
          resultMood: "neutral"
        },
        {
          label: `Local ads ($${t.toLocaleString()}/mo)`,
          hint: "Steady, sensible presence",
          tone: "steady",
          action: { setMarketing: "local" },
          result: "Sensible. Flyers, local feeds, the neighborhood paper. It works while you sleep, which is my favorite kind of working.",
          resultMood: "happy"
        },
        {
          label: "Go dark \u2014 word of mouth only",
          hint: "Free, and quiet",
          tone: "thrifty",
          action: { setMarketing: "none" },
          result: "Canceled everything. From here on, your customers are your advertising. Hope they're chatty.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "renovation-offer",
    category: "strategic",
    weight: (e) => {
  if (e.storeTier >= MAX_STORE_TIER || e.renovationMonthsLeft > 0) return 0;
  let t = e.history[e.history.length - 1];
  return t && t.lostToCapacity > t.customers * 0.08 ? 2.2 : 0.5;
},
    build: (e) => {
  let t = Math.round(businessOf(e.business).renovationCost * e.macro.cpi);
  return {
      id: "renovation-offer",
      venue: "inside",
      title: "Dee walks the space",
      speaker: "contractor",
      mood: "neutral",
      lines: [
        "*taps a wall, listens* Good bones. You're wasting them.",
        `I watched you turn people away at the door twice while I was measuring. A bigger, better room keeps them. $${t.toLocaleString()}, about two months of honest construction, done right the first time.`
      ],
      options: [
        {
          label: `Start the renovation ($${t.toLocaleString()})`,
          hint: "Two months of dust, then more room and +8 reputation",
          tone: "bold",
          action: "renovate",
          result: "*rolls out the plans on your counter* Crew starts Monday. Two months, some dust, a little noise \u2014 then you won't recognize the place.",
          resultMood: "happy"
        },
        {
          label: "Not yet",
          hint: "The war chest stays shut",
          tone: "steady",
          result: "Your call. Keep my quote \u2014 the line out your door is flattering, but flattery doesn't pay rent. I do callbacks.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "product-launch",
    category: "strategic",
    weight: (e) => e.productLines >= MAX_PRODUCT_LINES ? 0 : 0.4 + e.fatigue / 45,
    build: (e) => {
  let t = FLAVOR[e.business], o = Math.round(businessOf(e.business).productLineCost * e.macro.cpi);
  return {
      id: "product-launch",
      venue: "back",
      title: `Time to reinvent the ${t.item}?`,
      speaker: "manager",
      mood: "happy",
      lines: [
        "Okay. Don't say no yet. Remember that whole new line we've been testing after close? It's READY.",
        `${t.readyPhrase} Launch costs $${o.toLocaleString()} all in. Boredom is the one competitor we can't out-price, boss.`
      ],
      options: [
        {
          label: `Launch the new line ($${o.toLocaleString()})`,
          hint: "Novelty resets fatigue, raises ticket",
          tone: "bold",
          action: "productLine",
          result: "LAUNCH DAY. Regulars photographing the new board. Someone clapped. Someone CLAPPED, boss. I feel ten feet tall.",
          resultMood: "happy"
        },
        {
          label: "Keep it in development",
          hint: "Save the cash for now",
          tone: "thrifty",
          effects: { fatigueDelta: 2 },
          result: "\u2026Back in the binder it goes. The regulars ordered the usual today. A little less brightly, if you ask me.",
          resultMood: "worried"
        }
      ]
    };
}
  },
  {
    id: "bank-visit",
    category: "strategic",
    weight: (e) => e.cash < 8e3 ? 1.4 : e.loan > 0 && e.cash > e.loan + 15e3 ? 1.2 : 0.4,
    build: (e) => {
  let t = [];
  return e.loan + LOAN_STEP <= LOAN_CAP && t.push({
      label: `Borrow $${LOAN_STEP.toLocaleString()} at ${e.interestRate.toFixed(1)}%`,
      hint: "Fuel now, interest forever",
      tone: "bold",
      action: "borrow",
      result: "Funds cleared before you reach the door. A pleasure. It's always a pleasure \u2014 that's rather the point of my business.",
      resultMood: "happy"
    }), e.loan > 0 && e.cash >= Math.min(LOAN_STEP, e.loan) && t.push({
      label: `Repay $${Math.min(LOAN_STEP, e.loan).toLocaleString()}`,
      hint: "Shrink the interest bleed",
      tone: "steady",
      action: "repay",
      result: "Paid down. Your interest line just got a little less insulting. I'll admit I'm mildly disappointed.",
      resultMood: "neutral"
    }), t.push({
      label: "Just checking in",
      hint: "No moves today",
      tone: "thrifty",
      result: "Always happy to review the numbers. Do take a calendar on your way out. We had them printed.",
      resultMood: "neutral"
    }), {
      id: "bank-visit",
      venue: "office",
      title: "An appointment at the bank",
      speaker: "banker",
      mood: "neutral",
      lines: [
        `Ah \u2014 do sit. I took the liberty of printing your summary. Rates are at ${e.interestRate.toFixed(1)}%, and ${e.loan > 0 ? `you're carrying $${e.loan.toLocaleString()} with us` : "your slate is admirably clean"}.`,
        "The only question I ever ask: should money be moving?"
      ],
      options: t
    };
}
  },
  {
    id: "staffing-review",
    category: "strategic",
    weight: (e) => {
  let t = e.history[e.history.length - 1];
  if (!t) return 0.4;
  let o = businessOf(e.business), A = Math.ceil(t.customers / 30 / o.custPerStaffPerDay);
  return e.staff < A ? 2.5 : e.morale < 50 ? 1.8 : 0.6;
},
    build: (e) => {
  let t = businessOf(e.business), o = Math.round(t.wagePerStaff * locationOf(e.location).wageMult * e.macro.cpi), A = Math.round(e.staff * STAFF_BONUS_PER_HEAD * e.macro.cpi), a = [
      {
        label: `Hire another pair of hands ($${o.toLocaleString()}/mo)`,
        hint: "Service quality is capacity",
        tone: "bold",
        action: "hire",
        result: "New hire fumbled everything day one, nailed it by day three. The whole team just exhaled. Good call.",
        resultMood: "happy"
      },
      {
        label: `Pay a team bonus ($${A.toLocaleString()})`,
        hint: "Morale is a multiplier",
        tone: "steady",
        action: "bonus",
        result: "Envelopes at close of shift. Boss\u2026 everyone was five minutes EARLY this morning. I didn't know they could do that.",
        resultMood: "happy"
      }
    ];
  return e.staff > 1 && a.push({
      label: "Trim the roster by one",
      hint: "Save a salary, spend some trust",
      tone: "thrifty",
      action: "fire",
      result: "It's done. Hard conversation. The wage bill's smaller\u2026 so is the warmth in the room. I'll hold it together.",
      resultMood: "stern"
    }), {
      id: "staffing-review",
      venue: "inside",
      title: "The team, considered",
      speaker: "manager",
      mood: e.morale < 50 ? "worried" : "neutral",
      lines: [
        `Payroll day. ${e.staff} of us on the roster, morale sitting at about ${Math.round(e.morale)} out of 100, if you had to put a number on it. Which I just did.`,
        "Every option costs something \u2014 money, energy, or goodwill. What are we spending?"
      ],
      options: a
    };
}
  },
  {
    id: "poach-attempt",
    category: "strategic",
    weight: (e) => e.competitors.length > 0 && e.staff >= 2 ? 1.2 : 0,
    build: (e) => {
  let t = e.competitors[0]?.name ?? "the competition", o = we(300, e.macro.cpi);
  return {
      id: "poach-attempt",
      venue: "inside",
      title: "Sam closes the office door",
      speaker: "manager",
      mood: "worried",
      lines: [
        `Boss, I need to be straight with you. ${t} made me an offer. Real money.`,
        `I'd rather stay. This place is\u2026 look, I built half of it with you. But "rather" is doing a lot of work in that sentence. It's about $${o.toLocaleString()} more a month.`
      ],
      options: [
        {
          label: `Match it with a raise (+$${o.toLocaleString()}/mo)`,
          hint: "Keep your best, pay for it",
          tone: "steady",
          effects: {
            moraleDelta: 8,
            lingering: {
              id: "raise",
              label: "Payroll bump",
              monthsLeft: 6,
              demandMult: 1,
              cogsMult: 1.02,
              good: false
            }
          },
          result: "\u2026You didn't even hesitate. Okay. Okay! I'm not crying, there's flour in my eye. Back to work. FOREVER, apparently.",
          resultMood: "happy"
        },
        {
          label: "Wish them well",
          hint: "Nobody is irreplaceable, right?",
          tone: "thrifty",
          effects: { moraleDelta: -12, demandMult: 0.94, repDelta: -2 },
          result: "*from the doorway, apron folded on the counter* Take care of the place, yeah? \u2026Yeah.",
          resultMood: "stern"
        }
      ]
    };
}
  },
  {
    id: "landlord-visit",
    category: "ops",
    weight: (e) => 0.6 + (e.leaseMonthsLeft <= 3 ? 0.8 : 0),
    build: (e) => {
  let t = we(900, e.macro.cpi);
  return {
      id: "landlord-visit",
      venue: "street",
      title: "Mrs. Okafor inspects her property",
      speaker: "landlord",
      mood: "stern",
      lines: [
        "*runs a gloved finger along the window frame* Mm. I was in the neighborhood. I own half of it, after all.",
        "The frontage is looking\u2026 loved. Which is a landlord's way of saying tired. A tenant who maintains my property is a tenant I remember warmly at lease time."
      ],
      options: [
        {
          label: `Spruce up the frontage ($${t.toLocaleString()})`,
          hint: "Curb appeal + a warm lease memory",
          tone: "steady",
          cost: t,
          effects: {
            repDelta: 2,
            lingering: {
              id: "fresh-frontage",
              label: "Fresh frontage",
              monthsLeft: 3,
              demandMult: 1.04,
              cogsMult: 1,
              good: true
            }
          },
          result: "Fresh paint, polished glass. *she almost smiles* You take care of things. I shall make a note of it.",
          resultMood: "happy"
        },
        {
          label: "It has character, Mrs. Okafor",
          hint: "Free, but she remembers everything",
          tone: "thrifty",
          effects: { repDelta: -1 },
          result: '"Character." *writes something in a small black book* I also keep books, you know. Good day.',
          resultMood: "stern"
        }
      ]
    };
}
  },
  {
    id: "victor-visits",
    category: "growth",
    weight: (e) => e.competitors.length > 0 ? 1.1 : 0,
    build: (e) => {
  let t = FLAVOR[e.business], o = e.competitors[0]?.name ?? "his place", A = we(2500, e.macro.cpi);
  return {
      id: "victor-visits",
      venue: "inside",
      title: "The competition walks in",
      speaker: "rival",
      mood: "happy",
      lines: [
        `Nice place. Small, but nice. Victor \u2014 I run ${o}. Thought I'd finally see what the fuss is about.`,
        `Relax, I'm not here to borrow your playbook. Well. Not NOTHING. I'll pay $${A.toLocaleString()} for an hour of your time \u2014 how you run your operation. Call it\u2026 professional curiosity.`
      ],
      options: [
        {
          label: `Take the $${A.toLocaleString()}, talk shop`,
          hint: "Easy money, sharper rival",
          tone: "thrifty",
          cost: -A,
          effects: { lingering: {
            id: "briefed-rival",
            label: "Rival knows your playbook",
            monthsLeft: 4,
            demandMult: 0.95,
            cogsMult: 1,
            good: false
          } },
          result: "*taking notes* Fascinating. FASCINATING. You've been very helpful. You'll see just how helpful shortly.",
          resultMood: "happy"
        },
        {
          label: "Walk him out, politely",
          hint: "Your secrets stay yours",
          tone: "steady",
          effects: { repDelta: 1, moraleDelta: 3 },
          result: "*at the door* Worth a try. It's always worth a try. See you around, neighbor \u2014 the market decides these things anyway.",
          resultMood: "neutral"
        },
        {
          label: t.sampleLabel,
          hint: "Confidence is a message",
          tone: "bold",
          effects: { repDelta: 2 },
          result: t.sampleReaction,
          resultMood: "worried"
        }
      ]
    };
}
  },
  {
    id: "vega-walkthrough",
    category: "ops",
    weight: (e) => e.inspectionDue ? 0 : 0.6,
    build: (e, dice = Math.random) => {
  let t = we(600, e.macro.cpi), found = vegaFindings(e, dice),
    list = found.map((f, i) => `${i + 1}. ${f}`).join("\n");
  return {
      id: "vega-walkthrough",
      venue: "inside",
      ignored: {
        chance: 0.7,
        repDelta: -2,
        lingering: { id: "unseen-issue", label: found[0], monthsLeft: 3, demandMult: 0.98, cogsMult: 1.05, good: false }
      },
      title: "Inspector Vega, off duty. Mostly.",
      speaker: "inspector",
      mood: "neutral",
      lines: [
        "Off the record \u2014 I'm not inspecting today. I had lunch nearby and my feet walked me here out of habit.",
        "But habits notice things. Want me to point out what I'd flag if I WERE working? Free advice, one-time offer.",
        `Three things, then. Here's what I'd write down:\n\n${list}`
      ],
      options: [
        {
          label: `Fix all three now ($${t.toLocaleString()})`,
          hint: "Cheaper than a citation later",
          tone: "steady",
          cost: t,
          effects: { repDelta: 2, moraleDelta: 2 },
          result: `All three fixed by Friday. *nods* When I DO come back, this will be a boring visit. I love boring visits.`,
          resultMood: "happy"
        },
        {
          label: "Noted \u2014 we'll handle it ourselves",
          hint: "You know what they are now. Fixing them is on you.",
          energy: 14,
          tone: "thrifty",
          effects: dice() < 0.35 ? { lingering: {
            id: "unseen-issue",
            label: found[0],
            monthsLeft: 2,
            demandMult: 1,
            cogsMult: 1.04,
            good: false
          } } : {},
          result: "*shrugs* Your call. You know where they are now. Ships always look tight from the deck. It's the hull you want to worry about.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "catering-order",
    category: "growth",
    unsuited: ["barber"],
    weight: () => 0.9,
    build: (e) => {
  let t = FLAVOR[e.business], o = we(1800, e.macro.cpi);
  return {
      id: "catering-order",
      venue: "back",
      title: "A very big order",
      speaker: "manager",
      mood: "happy",
      lines: [
        `Boss! Big one just came in. ${t.bigOrder}. $${o.toLocaleString()}, paid up front.`,
        "Catch is, it's huge. That's two brutal days on top of regular service. The team can do it. The team will FEEL it."
      ],
      options: [
        {
          label: `Take the order (+$${o.toLocaleString()})`,
          hint: "A windfall, paid in sweat",
          tone: "steady",
          cost: -o,
          effects: { moraleDelta: -5, fatigueDelta: 1, repDelta: 2 },
          result: t.bigOrderDone,
          resultMood: "happy"
        },
        {
          label: "Too much strain \u2014 pass",
          hint: "Protect the team and the regulars",
          tone: "thrifty",
          effects: { moraleDelta: 2 },
          result: "I'll tell them we're booked. Honestly? Probably right. The regulars come first, and the team could use a normal week.",
          resultMood: "neutral"
        }
      ]
    };
}
  },
  {
    id: "local-critic",
    category: "growth",
    unsuited: ["convenience", "barber"],
    weight: (e) => 0.5 + e.reputation / 150,
    build: (e, dice = Math.random) => {
  let t = FLAVOR[e.business], o = we(400, e.macro.cpi), A = dice() < 0.7, a = dice() < 0.5;
  return {
      id: "local-critic",
      venue: "inside",
      title: "Miss June brings intelligence",
      speaker: "regular",
      mood: "worried",
      lines: [
        "Dear. Lean in. You didn't hear this from me \u2014 my niece works at the paper.",
        `A REVIEWER is coming this month. Anonymous, but my niece says they ${t.criticTell}. What are you going to do about it?`
      ],
      options: [
        {
          label: `Drill the team all week ($${o.toLocaleString()})`,
          hint: "Leave nothing to chance",
          tone: "steady",
          cost: o,
          effects: A ? {
            repDelta: 4,
            moraleDelta: -2,
            lingering: {
              id: "good-review",
              label: "Glowing write-up",
              monthsLeft: 2,
              demandMult: 1.06,
              cogsMult: 1,
              good: true
            }
          } : { moraleDelta: -4 },
          result: A ? `The write-up is in! "Precise, warm, worth crossing town for." I'm framing it. I'm framing TWO.` : "All that drilling and\u2026 no review ever ran. My niece thinks they got reassigned. The team is exhausted for nothing, dear.",
          resultMood: A ? "happy" : "worried"
        },
        {
          label: "We are what we are \u2014 act natural",
          hint: "A coin flip with your reputation",
          tone: "bold",
          effects: a ? { repDelta: 3 } : { repDelta: -3 },
          result: a ? `The review ran: "unpretentious and genuine." See? I always said you were genuine. I'll take my usual, dear.` : 'Oh dear. "Uneven on a Tuesday." UNEVEN. Well \u2014 nobody reads the Tuesday edition anyway. *pats your hand*',
          resultMood: a ? "happy" : "worried"
        }
      ]
    };
}
  },
  {
    id: "staff-idea",
    category: "ops",
    weight: (e) => e.morale >= 50 ? 0.9 : 0.3,
    build: (e) => {
  let t = FLAVOR[e.business], o = we(600, e.macro.cpi);
  return {
      id: "staff-idea",
      venue: "back",
      title: "Sam has been sketching again",
      speaker: "manager",
      mood: "happy",
      lines: [
        `Okay hear me out. I've been timing ${t.flowNoun} for two weeks. We cross paths eleven times an hour back here. ELEVEN.`,
        `Rearrange the stations \u2014 about $${o.toLocaleString()} in shelving and a weekend \u2014 and I can get us twenty minutes back per shift. I made a diagram. There's a laminated version.`
      ],
      options: [
        {
          label: `Fund the reorganization ($${o.toLocaleString()})`,
          hint: "Trust the laminated diagram",
          tone: "steady",
          cost: o,
          effects: {
            moraleDelta: 6,
            lingering: {
              id: "smooth-flow",
              label: "Streamlined prep",
              monthsLeft: 4,
              demandMult: 1,
              cogsMult: 0.97,
              good: true
            }
          },
          result: "IT WORKS. It works exactly like the diagram. Nobody has collided in three days. I have never been happier.",
          resultMood: "happy"
        },
        {
          label: "Interesting \u2014 maybe next quarter",
          hint: "Free, slightly deflating",
          tone: "thrifty",
          effects: { moraleDelta: -3 },
          result: "*rolls up the diagram very slowly* Sure. Next quarter. I'll just\u2026 keep colliding with people. Eleven times an hour.",
          resultMood: "worried"
        }
      ]
    };
}
  },
  {
    id: "neighbor-complaint",
    category: "ops",
    weight: () => 0.6,
    build: (e) => {
  let t = we(250, e.macro.cpi);
  return {
      id: "neighbor-complaint",
      venue: "street",
      title: "Marcus, less cheerful than usual",
      speaker: "neighbor",
      mood: "stern",
      lines: [
        "Hey. Neighbor to neighbor \u2014 your late crew's been leaving the bins out past midnight, and the lids don't shut.",
        "My six-AM class does NOT love the smell, and two of them mentioned it by name. Yours, not mine. Small thing now. Won't stay small."
      ],
      options: [
        {
          label: `Sort the bins properly ($${t.toLocaleString()})`,
          hint: "Good fences, good neighbors",
          tone: "steady",
          cost: t,
          effects: { repDelta: 2 },
          result: "THAT'S all I'm asking. New lids, new schedule, done. First smoothie's on me if you ever brave one.",
          resultMood: "happy"
        },
        {
          label: "Bins are bins, Marcus",
          hint: "Free, and neighborly relations sour",
          tone: "thrifty",
          effects: { repDelta: -3, loyaltyDelta: -6 },
          result: "*long exhale* Okay. Okay! Just know my members talk to YOUR customers. That's all I'll say. Bins are bins.",
          resultMood: "stern"
        }
      ]
    };
}
  },
  {
    id: "senior-discount",
    category: "growth",
    unsuited: ["convenience"],
    weight: (e) => 0.4 + locationOf(e.location).segmentMix.locals * 0.8,
    build: () => ({
      id: "senior-discount",
      venue: "inside",
      title: "A delegation of regulars",
      speaker: "regular",
      mood: "happy",
      lines: [
        "Dear, the bridge club took a vote \u2014 don't look alarmed, you won.",
        "We'd like a little regulars' discount. Nothing dramatic. Ten percent, weekday mornings. In exchange you get us, forever, and we are EXTREMELY loyal and EXTREMELY punctual."
      ],
      options: [
        {
          label: "Regulars' discount, weekday mornings",
          hint: "Thinner margin, thicker loyalty",
          tone: "steady",
          effects: {
            loyaltyDelta: 14,
            lingering: {
              id: "regulars-club",
              label: "Regulars' club",
              monthsLeft: 6,
              demandMult: 1.02,
              cogsMult: 1.02,
              good: true
            }
          },
          result: "WONDERFUL. I'll tell the club. You've just acquired eleven of the most reliable customers in the neighborhood, dear. We take attendance.",
          resultMood: "happy"
        },
        {
          label: "Everyone pays the same here",
          hint: "Fair, firm, a little chilly",
          tone: "thrifty",
          effects: { loyaltyDelta: -4 },
          result: "*sniffs* Principled. The club respects principle. The club also remembers, dear. We'll see you Tuesday regardless.",
          resultMood: "stern"
        }
      ]
    })
  },
  {
    id: "rush-prep",
    category: "strategic",
    weight: (e) => {
  let t = (e.month + 2) % 12 + 1, o = businessOf(e.business);
  return Math.min(Math.abs(t - o.peakMonth), 12 - Math.abs(t - o.peakMonth)) <= 1 ? 1.6 : 0.2;
},
    build: (e, dice = Math.random) => {
  let t = we(700, e.macro.cpi), o = dice() < 0.35;
  return {
      id: "rush-prep",
      venue: "back",
      title: "The busy season is coming",
      speaker: "supplier",
      mood: "neutral",
      lines: [
        "Boss. Calendar check \u2014 your big season's almost here, and everyone orders from me the same desperate week. Every year. Like clockwork.",
        `Pre-order now at $${t.toLocaleString()} and I lock your stock at today's prices, delivered early. Or ride your luck with everyone else. I'll love you either way, but one of you will be crying in three weeks.`
      ],
      options: [
        {
          label: `Pre-order the season's stock ($${t.toLocaleString()})`,
          hint: "Locked prices, zero scramble",
          tone: "steady",
          cost: t,
          effects: { lingering: {
            id: "stocked-up",
            label: "Season stocked",
            monthsLeft: 2,
            demandMult: 1,
            cogsMult: 0.94,
            good: true
          } },
          result: "Smart. SMART. Your pallet's already got your name on it. Watch everyone else fight over the leftovers in a few weeks.",
          resultMood: "happy"
        },
        {
          label: "We'll ride our luck",
          hint: "Keep the cash, roll the dice",
          tone: "thrifty",
          chain: { id: "luck-held", months: 3 },
          effects: o ? { lingering: {
            id: "stockout",
            label: "Supply scramble",
            monthsLeft: 2,
            demandMult: 0.95,
            cogsMult: 1.05,
            good: false
          } } : {},
          result: o ? "*three weeks later, on the phone* Yeahhh, so, about stock\u2026 everyone ordered at once. Like I said. Crying week." : "Luck held! This year. It held THIS year. I'm writing that down for next year's pitch.",
          resultMood: o ? "worried" : "neutral"
        }
      ]
    };
}
  },
  {
    id: "mystery-shopper",
    category: "ops",
    weight: (e) => e.staff >= 2 ? 0.6 : 0.2,
    build: (e, dice = Math.random) => {
  let t = FLAVOR[e.business], o = we(300, e.macro.cpi), A = dice() < 0.5;
  return {
      id: "mystery-shopper",
      venue: "office",
      title: "A test of the ordinary Tuesday",
      speaker: "accountant",
      mood: "neutral",
      lines: [
        "Management idea for you. Cheap one, even \u2014 you know I don't bring you expensive ideas.",
        `Send a friend in as a mystery shopper. $${o.toLocaleString()} covers ${t.mysteryCover} and a small thank-you. You'll learn what a stranger's Tuesday actually feels like, without you standing there making everyone behave.`
      ],
      options: [
        {
          label: `Run the mystery shop ($${o.toLocaleString()})`,
          hint: "The truth, cheaply",
          tone: "steady",
          cost: o,
          effects: A ? {
            moraleDelta: -2,
            lingering: {
              id: "service-tune",
              label: "Service tuned up",
              monthsLeft: 3,
              demandMult: 1.03,
              cogsMult: 1,
              good: true
            }
          } : { moraleDelta: 3, repDelta: 1 },
          result: A ? `Report's in: ${t.mysteryFindings}. All fixable \u2014 and now we're fixing them.` : "Report's in: essentially flawless. I'll admit I'm a little disappointed. The team earned this one \u2014 tell them.",
          resultMood: A ? "neutral" : "happy"
        },
        {
          label: "I trust what I see",
          hint: "Free, and comfortably blind",
          tone: "thrifty",
          result: "Noted. For the record: everyone behaves when the owner's watching. That's not data, that's theater. But noted.",
          resultMood: "neutral"
        }
      ]
    };
}
  }
];
function choiceToCard(choice) {
  let stage = {
    "bad-press": {
      speaker: "regular",
      mood: "worried",
      venue: "inside",
      lines: [
        "Dear. Sit down. Have you SEEN what they're saying online?",
        "Some reviewer with far too many followers tore this place apart. It's spreading. Bridge club is already asking me about it. How are you going to answer?"
      ]
    },
    "supplier-deal": {
      speaker: "supplier",
      mood: "happy",
      venue: "street",
      lines: [
        "Big day, boss. Head office finally approved what I've been pushing for: a real contract, just for you.",
        "Lock in 8% below market for six months. One grand to onboard, and supply spikes can't touch you. I pulled strings for this!"
      ]
    },
    influencer: {
      speaker: "influencer",
      mood: "happy",
      venue: "inside",
      lines: [
        "Okay so \u2014 hi, I'm Zoe, you've maybe seen my stuff? Two hundred thousand locals follow where I eat and shop.",
        "I want to feature THIS place. The vibe is so real. Two thousand for the full treatment. Fair warning: my followers will show up in force, and they'll expect something new next visit."
      ]
    }
  }[choice.id] ?? { speaker: "manager", mood: "neutral", venue: "inside", lines: [choice.body] };
  return {
    id: choice.id,
    title: choice.headline.replace(/^[^\w]*/, ""),
    speaker: stage.speaker,
    mood: stage.mood,
    venue: stage.venue,
    lines: stage.lines,
    fromEvent: true,
    options: choice.options.map((o, i) => ({ label: o.label, hint: o.hint, tone: i === 0 ? "bold" : "thrifty", result: "" }))
  };
}
function eventResponseLine(choiceId, optionIndex) {
  return {
    "bad-press": [
      {
        line: "A public apology AND retraining? Good. That's how my generation did it. I'll tell bridge club the matter is handled.",
        mood: "happy"
      },
      {
        line: "Ignore it?! Dear, that story is going to circulate like a casserole recipe. Don't say I didn't warn you.",
        mood: "stern"
      }
    ],
    "supplier-deal": [
      {
        line: "THERE it is! Signed and locked. Six months of prices nobody else on this street is getting. You're my favorite stop, don't tell the others.",
        mood: "happy"
      },
      {
        line: "Staying flexible, huh? I get it, I get it. Offer stands till head office notices I made it.",
        mood: "neutral"
      }
    ],
    influencer: [
      {
        line: "Posted! It's already doing numbers. Brace yourself \u2014 my followers are VERY enthusiastic. Good luck!!",
        mood: "happy"
      },
      {
        line: "Passing on free fame? Bold. Respect the confidence. My followers will find somewhere else to hang out, I guess.",
        mood: "neutral"
      }
    ]
  }[choiceId]?.[optionIndex] ?? { line: "Consider it done.", mood: "neutral" };
}
var CHAINS = {
  "luck-held": {
    speaker: "supplier", venue: "back", category: "ops",
    title: (c2) => "Tony leans on the doorframe",
    lines: (c2) => [
      `Remember ${c2.when}, when you told me you'd ride your luck on the season stock?`,
      "Luck's had a good run. It's over. Prices went where I said they'd go and I can't hold any back for you this time."
    ],
    options: () => [
      { label: "Pay the going rate now", hint: "It hurts once", tone: "steady", cost: 1400, effects: { cogsMult: 1.04 }, result: "Paid over the odds and said nothing. He had the decency not to say anything either." },
      { label: "Run thin and hope", hint: "You have been here before", tone: "bold", effects: { demandMult: 0.9, repDelta: -3 }, result: "Shelves looked sparse by the third week. People notice sparse." }
    ]
  },
  "grime-won": {
    speaker: "manager", venue: "inside", category: "ops",
    title: () => "Sam will not meet your eye",
    lines: (c2) => [
      `I said this back in ${c2.when} and I'll say it once more: the corners.`,
      "It's past corners now. A customer found something in a cup today. She was very polite about it, which was somehow worse."
    ],
    options: () => [
      { label: "Shut for two days and strip it", hint: "No arguing with it now", tone: "steady", cost: 900, energy: 16, effects: { demandMult: 0.94, conditionDelta: 25, repDelta: 2 }, result: "Two days, gloves on, everyone in. It gleams. It should never have got there." },
      { label: "Quietly comp her and move on", hint: "Cheaper today", tone: "thrifty", cost: 60, effects: { repDelta: -6, moraleDelta: -5 }, result: "She took the voucher. She has not been back. Sam watched you choose it." }
    ]
  },
  "price-landed": {
    speaker: "regular", venue: "inside", category: "strategic",
    title: () => "Miss June has an opinion",
    lines: (c2) => [
      `I've been coming here since you opened, and I noticed the new prices the day you put them up in ${c2.when}.`,
      "I'm not complaining, dear. I'm telling you what the others are saying, which is a different thing and much more useful."
    ],
    options: () => [
      { label: "Ask her what they're saying", hint: "Listen properly", tone: "steady", energy: 5, effects: { repDelta: 3, loyaltyDelta: 4 }, result: "Forty minutes and a free refill. You learned more than a month of guessing would have given you." },
      { label: "Thank her and keep moving", hint: "You have a shop to run", tone: "thrifty", effects: { loyaltyDelta: -2 }, result: "She let it go. She tells the others you're busy, which is kinder than you deserved." }
    ]
  }
};
function queueChain(s, id, months) {
  return { ...s, chains: [...s.chains ?? [], { id, due: s.month + months, when: monthName(s.month + 1) }] };
}
function chainToCard(c2) {
  let def = CHAINS[c2.id];
  return def && {
    id: `chain:${c2.id}`, chainOf: c2.id, category: def.category, venue: def.venue, speaker: def.speaker, mood: "worried",
    title: def.title(c2), lines: def.lines(c2), options: def.options(c2)
  };
}
function drawCards(e) {
  let dr = rng(e, "draw");
  let cards = [];
  e.pendingChoice && cards.push(choiceToCard(e.pendingChoice));
  let byCat = (cat) => CARDS.filter((d) => d.category === cat), drawn = /* @__PURE__ */ new Set(), speakersUsed = new Set(cards.map((card) => card.speaker)), drawFrom = (pool, anySpeaker = false) => {
    let avail = pool.filter((d) => !drawn.has(d.id) && (e.cooldowns?.[d.id] ?? 0) <= 0 && !(d.unsuited ?? []).includes(e.business)), weights = avail.map((d) => d.weight(e)), total = weights.reduce((a, b) => a + b, 0);
    if (total <= 0) return null;
    let r = dr() * total;
    for (let i = 0; i < avail.length; i++) if (r -= weights[i], r <= 0) {
      let built = avail[i].build(e, rng(e, "card:" + avail[i].id));
      return !anySpeaker && speakersUsed.has(built.speaker) ? (drawn.add(avail[i].id), drawFrom(pool, false) ?? drawFrom(pool, true)) : (drawn.add(avail[i].id), speakersUsed.add(built.speaker), built);
    }
    return null;
  }, shape = ["ops", "growth", "strategic", dr() < 0.5 ? "ops" : "growth"];
  // A consequence you posted forward comes first, but never doubles up a face:
  // one person cannot be two of your four conversations. It waits a month.
  for (let c2 of e.chains ?? []) {
    if (c2.due > e.month || cards.length >= DECISIONS_PER_MONTH) continue;
    let card = chainToCard(c2);
    card && !speakersUsed.has(card.speaker) && (cards.push(card), speakersUsed.add(card.speaker));
  }
  for (let cat of shape) {
    if (cards.length >= DECISIONS_PER_MONTH) break;
    let card = drawFrom(byCat(cat)) ?? drawFrom(CARDS);
    card && cards.push(card);
  }
  for (; cards.length < DECISIONS_PER_MONTH; ) {
    let n = drawFrom(CARDS);
    if (!n) break;
    cards.push(n);
  }
  return cards.slice(0, DECISIONS_PER_MONTH);
}
function applyOption(e, card, optionIndex) {
  if (card.fromEvent) {
    let resolved = resolveChoice(e, optionIndex).state, tone = card.options[optionIndex]?.tone, stats = tone ? { ...resolved.choiceStats, [tone]: (resolved.choiceStats?.[tone] ?? 0) + 1 } : resolved.choiceStats;
    return {
      ...resolved,
      choiceStats: stats,
      plan: { ...resolved.plan, decisionsMade: resolved.plan.decisionsMade + 1 }
    };
  }
  let opt = card.options[optionIndex];
  if (!opt) return e;
  let next = { ...e, plan: { ...e.plan }, effects: [...e.effects], log: [...e.log] };
  opt.cost && (next.cash -= opt.cost), opt.action && (opt.action === "renovate" ? next = { ...renovate(next), plan: next.plan } : opt.action === "productLine" ? next = { ...launchProductLine(next), plan: next.plan } : opt.action === "borrow" ? next = { ...borrow(next), plan: next.plan } : opt.action === "repay" ? next = { ...repay(next), plan: next.plan } : opt.action === "bonus" ? next = { ...payStaffBonus(next), plan: next.plan } : opt.action === "hire" ? next.staff = Math.min(14, next.staff + 1) : opt.action === "fire" ? (next.staff = Math.max(1, next.staff - 1), next.morale = Math.max(0, next.morale - 5)) : "setPrice" in opt.action ? next.priceLevel = opt.action.setPrice : "setMarketing" in opt.action && (next.marketingTier = opt.action.setMarketing));
  opt.energy && (next = moveEnergy(next, -opt.energy, opt.label));
  opt.chain && (next = queueChain(next, opt.chain.id, opt.chain.months));
  card.chainOf && (next.chains = (next.chains ?? []).filter((c2) => c2.id !== card.chainOf));
  let fx = opt.effects;
  return fx && (fx.demandMult && (next.plan.demandMult *= fx.demandMult), fx.cogsMult && (next.plan.cogsMult *= fx.cogsMult), fx.repDelta && (next.plan.repDelta += fx.repDelta), fx.moraleDelta && (next.plan.moraleDelta += fx.moraleDelta), fx.fatigueDelta && (next.plan.fatigueDelta += fx.fatigueDelta), fx.loyaltyDelta && (next.plan.loyaltyDelta += fx.loyaltyDelta), fx.conditionDelta && (next.condition = Math.max(0, Math.min(100, next.condition + fx.conditionDelta))), fx.lingering && next.effects.push({ ...fx.lingering })), next.plan.decisionsMade += 1, next.cooldowns = { ...next.cooldowns, [card.id]: COOLDOWNS[card.id] ?? 3 }, opt.tone && (next.choiceStats = { ...next.choiceStats, [opt.tone]: (next.choiceStats?.[opt.tone] ?? 0) + 1 }), next;
}
var pickR = Math.random, pick = (arr) => arr[Math.floor(pickR() * arr.length)], MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];
function calendarMonth(gameMonth) {
  return (gameMonth - 1 + 2) % 12 + 1;
}
function monthName(gameMonth) {
  return MONTH_NAMES[calendarMonth(gameMonth) - 1];
}
function yearOf(gameMonth) {
  return 1 + Math.floor((gameMonth - 1 + 2) / 12);
}
var SEASON_LINES = {
  winter: [
    "Cold rain streaks the windows and everyone comes in with their shoulders up.",
    "The heater hums all day. Daylight is gone by five.",
    "Snow slush tracks across the floor no matter how often you mop."
  ],
  spring: [
    "The street trees are budding and foot traffic is waking up with them.",
    "First warm week of the season \u2014 people are lingering outside again.",
    "Pollen dusts the windowsills. The morning light comes earlier now."
  ],
  summer: [
    "The afternoons are long and hot, and the sidewalk is busy late.",
    "Summer crowds drift past in no hurry at all.",
    "The AC strains through the afternoon rush."
  ],
  fall: [
    "Leaves pile against the doorway. The morning air has a bite to it.",
    "The after-work rush comes earlier as the days shorten.",
    "Sweater weather \u2014 your regulars linger a little longer inside."
  ]
};
function seasonOf(cal) {
  return cal === 12 || cal <= 2 ? "winter" : cal <= 5 ? "spring" : cal <= 8 ? "summer" : "fall";
}
var PHASE_LINES = {
  boom: [
    "The papers say the economy is roaring, and you can feel it in the till.",
    "Money is loose right now \u2014 people are treating themselves."
  ],
  steady: [
    "Business news is quiet. Steady as she goes.",
    "No headlines, no drama \u2014 the kind of month you can plan around."
  ],
  downturn: [
    "Customers are counting their change again. You can feel belts tightening.",
    "The slowdown is in the air \u2014 smaller orders, more hesitation."
  ],
  recession: [
    "The recession is the only thing anyone talks about. Every sale feels earned.",
    "Times are hard out there. People still come \u2014 but carefully."
  ]
}, STATE_HOOKS = {
  highFatigue: [
    "You catch a regular stifling a yawn at the menu. Same old, same old.",
    "The concept is feeling stale \u2014 you've seen three regulars less often lately."
  ],
  lowMorale: [
    "The team is quiet this week. Not the good kind of quiet.",
    "Someone left the break-room door shut all shift. Morale needs attention."
  ],
  highRep: [
    "A stranger tells you their friend recommended this place. Word is out.",
    "Your name is starting to mean something around here."
  ],
  lowCash: [
    "You check the account before opening. The number stares back, unimpressed.",
    "Cash is tight enough that you do the math twice on every order."
  ],
  rivals: [
    "On your walk in, you pass the competition. Their line is not short.",
    "A rival flyer is taped to the lamppost outside. Bold of them."
  ]
};
function monthOpen(s) {
  pickR = rng(s, "open");
  let cal = calendarMonth(s.month + 1), season = seasonOf(cal), name = s.ownerName ? `, ${s.ownerName}` : "";
  if (isClosedForReno(s)) return [
    `${monthName(s.month + 1)}, year ${yearOf(s.month + 1)}. The hoarding is still up${name}. Your ${businessOf(s.business).name.toLowerCase()} sells nothing this month.`,
    s.renovationMonthsLeft > 1 ? "Two months of this. The rent does not pause for plywood." : "One more month behind the boards, then you find out whether it was worth it.",
    pick(SEASON_LINES[season])
  ].join(" ");
  let lines = [
    `${monthName(s.month + 1)}, year ${yearOf(s.month + 1)}. You unlock the door of your ${businessOf(s.business).name.toLowerCase()} in ${locationOf(s.location).name}${name}.`,
    pick(SEASON_LINES[season]),
    pick(PHASE_LINES[s.macro.phase])
  ];
  return s.fatigue > 55 ? lines.push(pick(STATE_HOOKS.highFatigue)) : s.morale < 45 ? lines.push(pick(STATE_HOOKS.lowMorale)) : s.cash < 6e3 ? lines.push(pick(STATE_HOOKS.lowCash)) : s.competitors.length >= 2 ? lines.push(pick(STATE_HOOKS.rivals)) : s.reputation > 70 && lines.push(pick(STATE_HOOKS.highRep)), lines.join(" ");
}
function monthRecap(r, s) {
  pickR = rng(s, "recap");
  let profitLine = r.profit >= 4e3 ? pick([
    `A genuinely great month \u2014 ${fmtMoney(r.profit)} to the good.`,
    `You count the month out at +${fmtMoney(r.profit)}. This is what it's supposed to feel like.`
  ]) : r.profit >= 500 ? pick([
    `The month closes ${fmtMoney(r.profit)} in the black. Not glamorous, but forward.`,
    `A modest +${fmtMoney(r.profit)}. Rent is paid and the lights stay on.`
  ]) : r.profit >= -500 ? pick([
    "You basically broke even. A month of running to stand still.",
    "The ledger lands at almost exactly zero. All that work, a wash."
  ]) : pick([
    `The month bleeds ${fmtMoney(-r.profit)}. You feel every dollar of it.`,
    `Down ${fmtMoney(-r.profit)}. You sit with the books a long time after close.`
  ]), extras = [];
  return r.lostToCapacity > r.customers * 0.12 && extras.push("You turned people away at the door \u2014 the place simply cannot hold them."), r.taxes > 0 && extras.push(`The quarterly tax bill took ${fmtMoney(r.taxes)}.`), s.loyalty > 20 && r.loyalCustomers > 0 && extras.push(`${r.loyalCustomers} regulars now count this place as theirs.`), [profitLine, ...extras].join(" ");
}
function ji(e, t, o, A) {
  let a = o - t, s = A ? "It was not enough. The bank made its call while you were gone." : a >= 0 ? `The books moved ${fmtMoney(a)} in your favor.` : `Running on autopilot cost you ${fmtMoney(-a)}.`;
  return `You were away, and the world did not wait: ${e} month${e > 1 ? "s" : ""} passed. Your team kept the doors open without you \u2014 decisions deferred, opportunities missed. ${s}`;
}
function fmtMoney(v) {
  return `$${Math.round(Math.abs(v)).toLocaleString()}`;
}
var ca = 1200 * 1e3, Ni = 1440 * 60 * 1e3, Ji = 3;
var monthMs = () => (typeof state != "undefined" && state?.monthMs) || ca;
function Ki(e, t = Date.now()) {
  if (e.gameOver) return { state: e, monthsPassed: 0 };
  let o = t - (e.lastPlayedAt || t), A = Math.min(Ji, Math.floor(o / Ni), e.maxMonths - e.month);
  if (A <= 0) return { state: e, monthsPassed: 0 };
  let a = e.cash, s = e;
  for (let r = 0; r < A && !s.gameOver; r++) s = endMonth(s).state, s.pendingChoice && (s = { ...s, pendingChoice: null });
  return s = { ...s, lastPlayedAt: t, awayRecap: ji(A, a, s.cash, s.bankrupt) }, { state: s, monthsPassed: A };
}
var MENUS = {
  restaurant: {
    heading: "Dinner Menu",
    base: [
      { name: "Bruschetta", mult: 0.45 },
      { name: "House Pasta", mult: 1 },
      { name: "Grilled Salmon", mult: 1.35 },
      { name: "Steak Frites", mult: 1.6 },
      { name: "Tiramisu", mult: 0.5 }
    ],
    extras: [
      { name: "Truffle Risotto", mult: 1.5 },
      { name: "Weekend Brunch", mult: 1.1 },
      { name: "Wine Pairing Flight", mult: 0.9 },
      { name: "Catch of the Day", mult: 1.4 },
      { name: "Chef's Tasting Menu", mult: 2.2 }
    ]
  },
  convenience: {
    heading: "In Store Today",
    base: [
      { name: "Coffee to Go", mult: 0.35 },
      { name: "Deli Sandwich", mult: 0.8 },
      { name: "Snacks & Candy", mult: 0.3 },
      { name: "Cold Six-Pack", mult: 1.3 },
      { name: "Everyday Essentials", mult: 1 }
    ],
    extras: [
      { name: "Fresh Produce Corner", mult: 0.9 },
      { name: "Hot Food Counter", mult: 1.1 },
      { name: "Local Goods Shelf", mult: 1.2 },
      { name: "Pharmacy Basics", mult: 0.8 },
      { name: "Lottery & Games", mult: 0.5 }
    ]
  },
  coffee: {
    heading: "Drinks & Bites",
    base: [
      { name: "Drip Coffee", mult: 0.4 },
      { name: "Cappuccino", mult: 0.7 },
      { name: "Latte", mult: 0.75 },
      { name: "Cold Brew", mult: 0.8 },
      { name: "Butter Croissant", mult: 0.55 }
    ],
    extras: [
      { name: "Matcha Latte", mult: 0.85 },
      { name: "Nitro Cold Brew", mult: 0.95 },
      { name: "Seasonal Special", mult: 0.9 },
      { name: "Affogato", mult: 0.8 },
      { name: "Breakfast Sandwich", mult: 1.1 }
    ]
  },
  bakery: {
    heading: "Fresh This Morning",
    base: [
      { name: "Croissant", mult: 0.5 },
      { name: "Baguette", mult: 0.55 },
      { name: "Cinnamon Roll", mult: 0.65 },
      { name: "Sourdough Loaf", mult: 1 },
      { name: "Cookies (3)", mult: 0.45 }
    ],
    extras: [
      { name: "Focaccia", mult: 0.9 },
      { name: "Danish Box", mult: 1.4 },
      { name: "Macarons (6)", mult: 1.6 },
      { name: "Seasonal Pie", mult: 2.2 },
      { name: "Celebration Cake", mult: 3.5 }
    ]
  },
  barber: {
    heading: "Services",
    base: [
      { name: "Classic Cut", mult: 1 },
      { name: "Skin Fade", mult: 1.1 },
      { name: "Beard Trim", mult: 0.5 },
      { name: "Kids Cut", mult: 0.7 },
      { name: "Hot Towel Shave", mult: 1.3 }
    ],
    extras: [
      { name: "Head Massage Add-on", mult: 0.6 },
      { name: "Color & Style", mult: 1.6 },
      { name: "Grooming Products", mult: 0.8 },
      { name: "Full Service Package", mult: 1.8 },
      { name: "Monthly Membership", mult: 3 }
    ]
  }
};
function currentMenu(e) {
  let biz = businessOf(e.business), def = MENUS[e.business], unit = biz.baseTicket * priceLevelOf(e.priceLevel).mult * e.macro.cpi, a = [
    ...def.base.map((i) => ({ name: i.name, price: i.mult * unit, isNew: false })),
    ...def.extras.slice(0, e.productLines).map((i) => ({ name: i.name, price: i.mult * unit, isNew: true }))
  ], level = priceLevelOf(e.priceLevel), notes = {
    budget: "Everyday low prices",
    value: "Fair prices, honest portions",
    standard: "The neighborhood standard",
    premium: "Quality worth a little more",
    luxury: "A finer experience"
  };
  return { heading: def.heading, lines: a, note: notes[level.id] };
}
function formatPrice(p) {
  return p >= 100 ? `$${Math.round(p)}` : `$${p.toFixed(2)}`;
}
import * as THREE6 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var Wi = class {
  constructor(minX, minZ, maxX, maxZ, cell = 0.3) {
    this.area = null, this.cell = cell, this.minX = minX, this.minZ = minZ, this.w = Math.ceil((maxX - minX) / cell), this.h = Math.ceil((maxZ - minZ) / cell), this.blocked = new Uint8Array(this.w * this.h);
  }
  addBox(b, pad) {
    let x0 = b.x0 - pad, x1 = b.x1 + pad, z0 = b.z0 - pad, z1 = b.z1 + pad, i0 = Math.max(0, Math.floor((x0 - this.minX) / this.cell)), i1 = Math.min(this.w - 1, Math.ceil((x1 - this.minX) / this.cell)), j0 = Math.max(0, Math.floor((z0 - this.minZ) / this.cell)), j1 = Math.min(this.h - 1, Math.ceil((z1 - this.minZ) / this.cell));
    for (let j2 = j0; j2 <= j1; j2++) for (let i = i0; i <= i1; i++) {
      let cx = this.minX + (i + 0.5) * this.cell, cz = this.minZ + (j2 + 0.5) * this.cell;
      cx > x0 && cx < x1 && cz > z0 && cz < z1 && (this.blocked[j2 * this.w + i] = 1);
    }
  }
  labelAreas() {
    let W = this.w, H = this.h, area = new Int32Array(W * H), stack = new Int32Array(W * H), id = 0;
    for (let start = 0; start < W * H; start++) {
      if (this.blocked[start] || area[start]) continue;
      id++;
      let top = 0;
      for (stack[top++] = start, area[start] = id; top; ) {
        let c2 = stack[--top], i = c2 % W, j2 = c2 / W | 0;
        i > 0 && !this.blocked[c2 - 1] && !area[c2 - 1] && (area[c2 - 1] = id, stack[top++] = c2 - 1), i < W - 1 && !this.blocked[c2 + 1] && !area[c2 + 1] && (area[c2 + 1] = id, stack[top++] = c2 + 1), j2 > 0 && !this.blocked[c2 - W] && !area[c2 - W] && (area[c2 - W] = id, stack[top++] = c2 - W), j2 < H - 1 && !this.blocked[c2 + W] && !area[c2 + W] && (area[c2 + W] = id, stack[top++] = c2 + W);
      }
    }
    this.area = area;
  }
  areaAt(i, j2) {
    return this.area && i >= 0 && j2 >= 0 && i < this.w && j2 < this.h ? this.area[j2 * this.w + i] : 0;
  }
  ci(x) {
    return Math.floor((x - this.minX) / this.cell);
  }
  cj(z) {
    return Math.floor((z - this.minZ) / this.cell);
  }
  wx(i) {
    return this.minX + (i + 0.5) * this.cell;
  }
  wz(j2) {
    return this.minZ + (j2 + 0.5) * this.cell;
  }
  freeCell(i, j2) {
    return i >= 0 && j2 >= 0 && i < this.w && j2 < this.h && !this.blocked[j2 * this.w + i];
  }
  isFree(x, z) {
    return this.freeCell(this.ci(x), this.cj(z));
  }
  nearestFree(x, z, area = 0) {
    let i0 = this.ci(x), j0 = this.cj(z), ok = (i, j2) => this.freeCell(i, j2) && (!area || this.areaAt(i, j2) === area);
    if (ok(i0, j0)) return [i0, j0];
    for (let r = 1; r < 70; r++) {
      let best = null, bestD = 1 / 0;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
        let i = i0 + di, j2 = j0 + dj;
        if (!ok(i, j2)) continue;
        let d = di * di + dj * dj;
        d < bestD && (bestD = d, best = [i, j2]);
      }
      if (best) return best;
    }
    return null;
  }
  lineFree(ax, az, bx, bz) {
    let dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), steps = Math.max(1, Math.ceil(len / (this.cell * 0.4)));
    for (let k = 0; k <= steps; k++) {
      let t = k / steps;
      if (!this.isFree(ax + dx * t, az + dz * t)) return false;
    }
    return true;
  }
  findPath(sx, sz, tx, tz) {
    let a = this.nearestFree(sx, sz);
    if (!a) return null;
    let reach = this.areaAt(a[0], a[1]), t = this.nearestFree(tx, tz, reach);
    if (!t) return null;
    let n = this.w, N2 = this.w * this.h, start = a[1] * n + a[0], goal = t[1] * n + t[0], endX = this.wx(t[0]), endZ = this.wz(t[1]), exactEnd = this.isFree(tx, tz) && (!reach || this.areaAt(this.ci(tx), this.cj(tz)) === reach);
    if (start === goal) return [{ x: exactEnd ? tx : endX, z: exactEnd ? tz : endZ }];
    let g = new Float32Array(N2).fill(1 / 0), from = new Int32Array(N2).fill(-1), closed = new Uint8Array(N2), heap = [], f = new Float32Array(N2), push = (n2) => {
      heap.push(n2);
      let k2 = heap.length - 1;
      for (; k2 > 0; ) {
        let p = k2 - 1 >> 1;
        if (f[heap[p]] <= f[heap[k2]]) break;
        [heap[p], heap[k2]] = [heap[k2], heap[p]], k2 = p;
      }
    }, pop = () => {
      let top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let k2 = 0;
        for (; ; ) {
          let l = 2 * k2 + 1, r = l + 1, m = k2;
          if (l < heap.length && f[heap[l]] < f[heap[m]] && (m = l), r < heap.length && f[heap[r]] < f[heap[m]] && (m = r), m === k2) break;
          [heap[m], heap[k2]] = [heap[k2], heap[m]], k2 = m;
        }
      }
      return top;
    }, hx = t[0], hz = t[1], heur = (i, j2) => {
      let dx = Math.abs(i - hx), dz = Math.abs(j2 - hz);
      return dx + dz + (Math.SQRT2 - 2) * Math.min(dx, dz);
    };
    g[start] = 0, f[start] = heur(a[0], a[1]), push(start);
    let found = false, guard = 0;
    for (; heap.length && guard++ < 4e5; ) {
      let cur = pop();
      if (cur === goal) {
        found = true;
        break;
      }
      if (closed[cur]) continue;
      closed[cur] = 1;
      let ci = cur % n, cj = cur / n | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        let ni = ci + di, nj = cj + dj;
        if (!this.freeCell(ni, nj) || di && dj && (!this.freeCell(ci + di, cj) || !this.freeCell(ci, cj + dj))) continue;
        let He = nj * n + ni;
        if (closed[He]) continue;
        let ng = g[cur] + (di && dj ? Math.SQRT2 : 1);
        ng < g[He] && (g[He] = ng, from[He] = cur, f[He] = ng + heur(ni, nj), push(He));
      }
    }
    if (!found) return null;
    let raw = [];
    for (let U = goal; U !== -1; U = from[U]) raw.push({ x: this.wx(U % n), z: this.wz(U / n | 0) });
    raw.reverse(), raw[raw.length - 1] = { x: exactEnd ? tx : endX, z: exactEnd ? tz : endZ };
    let out = [], anchor = { x: sx, z: sz }, k = 0;
    for (; k < raw.length; ) {
      let far = k;
      for (let m = raw.length - 1; m > k; m--) if (this.lineFree(anchor.x, anchor.z, raw[m].x, raw[m].z)) {
        far = m;
        break;
      }
      out.push(raw[far]), anchor = raw[far], k = far + 1;
    }
    return out;
  }
};
function collide(p, t, boxes) {
  for (let b of boxes) {
    let cx = Math.max(b.x0, Math.min(p.x, b.x1)), cz = Math.max(b.z0, Math.min(p.z, b.z1)), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (!(d2 >= t * t)) if (d2 > 1e-9) {
      let d = Math.sqrt(d2);
      p.x = cx + dx / d * t, p.z = cz + dz / d * t;
    } else {
      let l = p.x - b.x0, rr2 = b.x1 - p.x, f = p.z - b.z0, bt = b.z1 - p.z, m = Math.min(l, rr2, f, bt);
      m === l ? p.x = b.x0 - t : m === rr2 ? p.x = b.x1 + t : m === f ? p.z = b.z0 - t : p.z = b.z1 + t;
    }
  }
}
import * as THREE2 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
function batch(root, exclude = /* @__PURE__ */ new Set()) {
  root.updateMatrixWorld(true);
  let inv = root.matrixWorld.clone().invert(), buckets = /* @__PURE__ */ new Map(), victims = [], s = new THREE.Matrix4(), visit = (o) => {
    if (o !== root && exclude.has(o)) return;
    let mesh = o;
    if (mesh.isMesh && !o.isPoints && !Array.isArray(mesh.material) && o.visible && !o.userData.keep) {
      let l = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      s.multiplyMatrices(inv, mesh.matrixWorld), l.applyMatrix4(s), l.attributes.uv || l.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(l.attributes.position.count * 2), 2)), l.attributes.normal || l.computeVertexNormals();
      for (let k of Object.keys(l.attributes)) k !== "position" && k !== "normal" && k !== "uv" && l.deleteAttribute(k);
      let mat2 = mesh.material, key = `${mat2.uuid}|${mesh.castShadow}|${mesh.receiveShadow}`, b = buckets.get(key);
      b || (b = { mat: mat2, cast: mesh.castShadow, receive: mesh.receiveShadow, geos: [] }, buckets.set(key, b)), b.geos.push(l), victims.push(mesh);
    }
    for (let c2 of [...o.children]) visit(c2);
  };
  visit(root);
  for (let b of buckets.values()) {
    if (b.geos.length < 2) {
      b.geos.forEach((g) => g.dispose());
      continue;
    }
    let i = 0;
    for (let m of b.geos) i += m.attributes.position.count;
    let pos = new Float32Array(i * 3), nor = new Float32Array(i * 3), uv = new Float32Array(i * 2), o = 0;
    for (let m of b.geos) pos.set(m.attributes.position.array, o * 3), nor.set(m.attributes.normal.array, o * 3), uv.set(m.attributes.uv.array, o * 2), o += m.attributes.position.count, m.dispose();
    let merged = new THREE.BufferGeometry();
    merged.setAttribute("position", new THREE.BufferAttribute(pos, 3)), merged.setAttribute("normal", new THREE.BufferAttribute(nor, 3)), merged.setAttribute("uv", new THREE.BufferAttribute(uv, 2)), merged.computeBoundingSphere();
    let mesh = new THREE.Mesh(merged, b.mat);
    mesh.castShadow = b.cast, mesh.receiveShadow = b.receive, mesh.userData.batched = true, root.add(mesh);
    for (let v of victims) v.material === b.mat && v.castShadow === b.cast && v.receiveShadow === b.receive && (v.userData.merged = true);
  }
  for (let n of victims) n.userData.merged && n.removeFromParent();
}
var matCache = /* @__PURE__ */ new Map();
function mat(color, rough = 0.85, metal = 0) {
  let key = `${color}|${rough}|${metal}`, m = matCache.get(key);
  return m || (m = new THREE2.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), matCache.set(key, m)), m;
}
var torsoProfile = [
  [0, 0],
  [0.155, 0],
  [0.15, 0.06],
  [0.135, 0.17],
  [0.15, 0.27],
  [0.172, 0.36],
  [0.182, 0.42],
  [0.165, 0.47],
  [0.1, 0.505],
  [0, 0.515]
].map(([r, y]) => new THREE2.Vector2(r, y)), skirtProfile = [[0, -0.42], [0.25, -0.42], [0.2, -0.2], [0.16, 0]].map(([r, y]) => new THREE2.Vector2(r, y)), N = {
  torso: new THREE2.LatheGeometry(torsoProfile, 20).scale(1, 1, 0.66),
  pelvis: new THREE2.SphereGeometry(0.155, 18, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65).scale(1, 0.9, 0.7),
  skirt: new THREE2.LatheGeometry(skirtProfile, 20).scale(1, 1, 0.75),
  thigh: new THREE2.CapsuleGeometry(0.068, 0.34, 4, 12).translate(0, -0.21, 0),
  shin: new THREE2.CapsuleGeometry(0.052, 0.36, 4, 12).translate(0, -0.215, 0),
  shoe: new THREE2.BoxGeometry(0.095, 0.075, 0.25).translate(0, -0.468, 0.045),
  upperArm: new THREE2.CapsuleGeometry(0.047, 0.22, 4, 10).translate(0, -0.15, 0),
  forearm: new THREE2.CapsuleGeometry(0.04, 0.2, 4, 10).translate(0, -0.135, 0),
  hand: new THREE2.SphereGeometry(0.044, 10, 8).scale(0.8, 1.15, 0.55).translate(0, -0.3, 0),
  neck: new THREE2.CylinderGeometry(0.048, 0.055, 0.12, 12),
  head: new THREE2.SphereGeometry(0.11, 28, 22).scale(0.9, 1.12, 1),
  jaw: new THREE2.SphereGeometry(0.085, 18, 12).scale(0.95, 0.75, 1),
  sclera: new THREE2.SphereGeometry(0.0155, 12, 8).scale(1.25, 0.9, 0.6),
  iris: new THREE2.SphereGeometry(85e-4, 10, 8),
  brow: new THREE2.BoxGeometry(0.036, 8e-3, 0.01),
  nose: new THREE2.ConeGeometry(0.014, 0.036, 8).rotateX(-0.25),
  lip: new THREE2.CapsuleGeometry(55e-4, 0.03, 3, 6).rotateZ(Math.PI / 2),
  ear: new THREE2.SphereGeometry(0.02, 8, 6).scale(0.5, 1.2, 0.85),
  hairCap: new THREE2.SphereGeometry(0.118, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.93, 1.12, 1.04),
  hairBack: new THREE2.SphereGeometry(0.117, 22, 12, Math.PI * 1.05, Math.PI * 0.9, Math.PI * 0.3, Math.PI * 0.4).scale(0.93, 1.12, 1.04),
  afro: new THREE2.IcosahedronGeometry(0.14, 3),
  bun: new THREE2.SphereGeometry(0.048, 14, 10),
  longBack: new THREE2.CylinderGeometry(0.112, 0.125, 0.3, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8),
  pony: new THREE2.CapsuleGeometry(0.03, 0.18, 4, 8),
  capTop: new THREE2.SphereGeometry(0.122, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42).scale(0.95, 1.05, 1.05),
  capBrim: new THREE2.CylinderGeometry(0.095, 0.095, 0.012, 18, 1, false, -Math.PI / 2, Math.PI).scale(1, 1, 1.15),
  hardhat: new THREE2.SphereGeometry(0.135, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
  hatBrim: new THREE2.CylinderGeometry(0.16, 0.16, 0.014, 22),
  lens: new THREE2.TorusGeometry(0.021, 35e-4, 6, 18),
  bridge: new THREE2.BoxGeometry(0.022, 4e-3, 4e-3),
  apron: new THREE2.PlaneGeometry(0.3, 0.6),
  tie: new THREE2.BoxGeometry(0.045, 0.3, 0.01),
  collar: new THREE2.TorusGeometry(0.06, 0.016, 6, 16).rotateX(Math.PI / 2).scale(1, 1, 0.8),
  clip: new THREE2.BoxGeometry(0.17, 0.23, 0.012),
  phone: new THREE2.BoxGeometry(0.035, 0.07, 8e-3),
  brooch: new THREE2.SphereGeometry(0.014, 8, 6),
  belt: new THREE2.TorusGeometry(0.15, 0.012, 4, 22).rotateX(Math.PI / 2).scale(1, 1, 0.68)
};
function shade(hex, k) {
  let c2 = new THREE2.Color(hex);
  return c2.multiplyScalar(k), `#${c2.getHexString()}`;
}
var idSeq = 0, _Person = class PersonBase {
  constructor(look, opts = {}) {
    this.id = ++idSeq, this.root = new THREE2.Group(), this.body = new THREE2.Group(), this.hip = new THREE2.Group(), this.torso = new THREE2.Group(), this.head = new THREE2.Group(), this.speed = 1.35, this.heading = 0, this.targetHeading = 0, this.path = [], this.onArrive = null, this.phase = Math.random() * 10, this.t = Math.random() * 10, this.gesture = "none", this.weary = 0, this.yawn = 0, this.yawnT = 8 + Math.random() * 10, this.sitting = false, this.sitHeight = 0.47, this.moving = false, this.radius = 0.28, this.lookTarget = null, this.userData = {}, this.look = look;
    let top = mat(look.clothes, 0.88), pants = mat(look.pants ?? shade(look.clothes, 0.42), 0.9), skin = new THREE2.MeshStandardMaterial({ color: look.skin, roughness: 0.55 }), hair = mat(look.hairColor, 0.7), shoe = mat(look.shoes ?? "#24201d", 0.55), build = look.build ?? 1, add = (parent, o) => (parent.add(o), o), mesh = (g, m, shadow = true) => {
      let x = new THREE2.Mesh(g, m);
      return x.castShadow = shadow, x;
    };
    this.root.add(this.body), this.hip.position.y = PersonBase.HIP, this.body.add(this.hip);
    let pel = add(this.hip, mesh(N.pelvis, look.bottom === "skirt" ? top : pants));
    pel.position.y = 0.02, pel.scale.x = build, look.bottom === "skirt" ? add(this.hip, mesh(N.skirt, top)).position.y = 0.03 : add(this.hip, mesh(N.belt, mat("#2a2522", 0.5), false)).position.y = 0.06;
    let leg = (x) => {
      let thigh = new THREE2.Group();
      thigh.position.set(x * build, 0, 0), this.hip.add(thigh), thigh.add(mesh(N.thigh, look.bottom === "skirt" ? skin : pants));
      let shin = new THREE2.Group();
      return shin.position.y = -0.42, thigh.add(shin), shin.add(mesh(N.shin, look.bottom === "skirt" ? skin : pants)), shin.add(mesh(N.shoe, shoe)), [thigh, shin];
    };
    [this.thighL, this.shinL] = leg(0.088), [this.thighR, this.shinR] = leg(-0.088), this.torso.position.y = 0.04, this.hip.add(this.torso);
    let t = add(this.torso, mesh(N.torso, top));
    t.scale.x = build;
    let neck = add(this.torso, mesh(N.neck, skin));
    neck.position.y = 0.55;
    let arm = (x) => {
      let sh = new THREE2.Group();
      sh.position.set(x * build, 0.45, 0), sh.rotation.z = x > 0 ? 0.08 : -0.08, this.torso.add(sh), sh.add(mesh(N.upperArm, top));
      let el = new THREE2.Group();
      return el.position.y = -0.3, sh.add(el), el.add(mesh(N.forearm, look.sleeves === "short" ? skin : top)), el.add(mesh(N.hand, skin)), [sh, el];
    };
    [this.armL, this.elbowL] = arm(0.205), [this.armR, this.elbowR] = arm(-0.205), this.head.position.y = 0.66, this.torso.add(this.head), this.head.add(mesh(N.head, skin)), add(this.head, mesh(N.jaw, skin)).position.set(0, -0.05, 0.012);
    let white = mat("#f4f1ea", 0.35), iris = mat("#2a1d16", 0.3);
    for (let sx of [-1, 1]) {
      add(this.head, mesh(N.sclera, white, false)).position.set(sx * 0.037, 0.012, 0.093), add(this.head, mesh(N.iris, iris, false)).position.set(sx * 0.037, 0.012, 0.102);
      let b = add(this.head, mesh(N.brow, hair, false));
      b.position.set(sx * 0.038, 0.04, 0.1), b.rotation.z = sx * -0.12, add(this.head, mesh(N.ear, skin, false)).position.set(sx * 0.1, 0, 0);
    }
    add(this.head, mesh(N.nose, mat(shade(look.skin, 0.93), 0.55), false)).position.set(0, -0.012, 0.112), add(this.head, mesh(N.lip, mat(shade(look.skin, 0.68), 0.5), false)).position.set(0, -0.056, 0.093), this.buildHair(hair), this.buildAccessory(), batch(this.head), this.hit = new THREE2.Mesh(new THREE2.CylinderGeometry(0.42, 0.42, 1.85, 8), new THREE2.MeshBasicMaterial({ visible: false })), this.hit.position.y = 0.92, this.hit.userData.person = this, this.root.userData.person = this, this.root.add(this.hit), this.scale = opts.scale ?? look.height ?? 1, this.root.scale.setScalar(this.scale);
  }
  buildHair(hair) {
    let style = this.look.hair, h = this.head, add = (g, m, x = 0, y = 0, z = 0) => {
      let mesh = new THREE2.Mesh(g, m);
      return mesh.position.set(x, y, z), mesh.castShadow = true, h.add(mesh), mesh;
    };
    if (style === "bald") return;
    if (style === "cap") {
      let capM = mat(this.look.capColor ?? shade(this.look.clothes, 0.75), 0.75);
      add(N.hairBack, hair, 0, -5e-3, -4e-3);
      let top = add(N.capTop, capM, 0, 0.012, -4e-3);
      top.rotation.x = -0.1;
      let brim = add(N.capBrim, capM, 0, 0.045, 0.1);
      brim.rotation.x = 0.1;
      return;
    }
    if (style === "curly") {
      add(N.afro, hair, 0, 0.04, -0.018).scale.set(0.93, 0.86, 0.9);
      return;
    }
    let cap = add(N.hairCap, hair, 0, 4e-3, -6e-3);
    if (cap.rotation.x = -0.32, add(N.hairBack, hair), style === "bun") add(N.bun, hair, 0, 0.1, -0.09);
    else if (style === "long") add(N.longBack, hair, 0, -0.1, -4e-3).scale.set(0.95, 1, 0.95);
    else if (style === "ponytail") {
      let p = add(N.pony, hair, 0, -0.04, -0.13);
      p.rotation.x = 0.3, add(N.bun, hair, 0, 0.02, -0.112).scale.setScalar(0.6);
    }
  }
  buildAccessory() {
    let acc = this.look.accessory;
    if (acc) {
      if (acc === "glasses") {
        let m = mat("#26262b", 0.35, 0.4);
        for (let sx of [-1, 1]) {
          let l = new THREE2.Mesh(N.lens, m);
          l.position.set(sx * 0.037, 0.013, 0.108), this.head.add(l);
        }
        let b = new THREE2.Mesh(N.bridge, m);
        b.position.set(0, 0.015, 0.112), this.head.add(b);
      } else if (acc === "hardhat") {
        let o = mat("#f2b632", 0.45), hh = new THREE2.Mesh(N.hardhat, o);
        hh.position.y = 0.025, hh.castShadow = true, this.head.add(hh);
        let br = new THREE2.Mesh(N.hatBrim, o);
        br.position.set(0, 0.03, 0.01), this.head.add(br);
      } else if (acc === "apron") {
        let ap = new THREE2.Mesh(N.apron, new THREE2.MeshStandardMaterial({ color: "#f1ede4", roughness: 0.95, side: THREE2.DoubleSide }));
        ap.position.set(0, 0.2, 0.118), ap.rotation.x = -0.08, this.torso.add(ap);
      } else if (acc === "tie") {
        let tie = new THREE2.Mesh(N.tie, mat("#8f2732", 0.55));
        tie.position.set(0, 0.36, 0.123), tie.rotation.x = -0.12, this.torso.add(tie);
        let col = new THREE2.Mesh(N.collar, mat("#f2f0ea", 0.7));
        col.position.set(0, 0.5, 5e-3), this.torso.add(col);
      } else if (acc === "clipboard") {
        let c2 = new THREE2.Mesh(N.clip, mat("#9a7448", 0.65));
        c2.position.set(0, -0.3, 0.06), c2.rotation.x = -0.4, this.elbowR.add(c2), this.armR.userData.hold = -0.4, this.elbowR.userData.hold = -1.1;
      } else if (acc === "phone") {
        let p = new THREE2.Mesh(N.phone, mat("#18181c", 0.25, 0.3));
        p.position.set(0, -0.31, 0.03), p.rotation.x = -0.4, this.elbowR.add(p), this.armR.userData.hold = -0.25, this.elbowR.userData.hold = -1.5;
      } else if (acc === "brooch" || acc === "scissorsPin") {
        let o = new THREE2.Mesh(N.brooch, mat(acc === "brooch" ? "#d9b44a" : "#c9cdd2", 0.3, 0.8));
        o.position.set(0.075, 0.4, 0.105), this.torso.add(o);
      }
    }
  }
  get x() {
    return this.root.position.x;
  }
  get z() {
    return this.root.position.z;
  }
  get eyeHeight() {
    return (PersonBase.HIP + 0.04 + 0.66 + 0.012) * this.scale + this.root.position.y + this.body.position.y * this.scale;
  }
  setVisible(v) {
    this.body.visible = v;
  }
  place(x, z, heading = this.heading) {
    this.root.position.set(x, this.root.position.y, z), this.heading = this.targetHeading = heading, this.root.rotation.y = heading;
  }
  face(x, z) {
    let dx = x - this.x, dz = z - this.z;
    dx * dx + dz * dz > 1e-4 && (this.targetHeading = Math.atan2(dx, dz));
  }
  faceHeading(h) {
    this.targetHeading = h;
  }
  setHeading(h) {
    this.heading = this.targetHeading = h, this.root.rotation.y = h;
  }
  walkTo(path2, onArrive = null) {
    this.sitting = false, this.path = path2 ? [...path2] : [], this.onArrive = onArrive, !this.path.length && onArrive && (this.onArrive = null, onArrive());
  }
  stop() {
    this.path = [], this.onArrive = null;
  }
  sit(heading) {
    this.stop(), this.sitting = true, this.faceHeading(heading), this.heading = heading;
  }
  update(dt, groundY2, boxes) {
    let moved = 0;
    if (this.path.length && !this.sitting) {
      let wp = this.path[0], dx = wp.x - this.x, dz = wp.z - this.z, d = Math.hypot(dx, dz), step = this.speed * dt;
      if (d <= Math.max(step, 0.06)) {
        if (this.root.position.x = wp.x, this.root.position.z = wp.z, this.path.shift(), moved = d, !this.path.length) {
          let cb = this.onArrive;
          this.onArrive = null, cb?.();
        }
      } else this.root.position.x += dx / d * step, this.root.position.z += dz / d * step, this.targetHeading = Math.atan2(dx, dz), moved = step;
      if (boxes) {
        let p = { x: this.root.position.x, z: this.root.position.z };
        collide(p, this.radius, boxes), this.root.position.x = p.x, this.root.position.z = p.z;
      }
    }
    this.animate(dt, moved / Math.max(dt, 1e-4), groundY2);
  }
  animate(dt, speed, groundY2) {
    this.t += dt, this.moving = speed > 0.15;
    let dh = this.targetHeading - this.heading;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh)), this.heading += dh * Math.min(1, dt * 9), this.root.rotation.y = this.heading;
    let gy = groundY2(this.x, this.z);
    this.root.position.y += (gy - this.root.position.y) * Math.min(1, dt * 12);
    let k = Math.min(1, dt * 10), ease = (o, v, axis = "x") => {
      o.rotation[axis] += (v - o.rotation[axis]) * k;
    }, holdA = this.armR.userData.hold ?? 0, holdE = this.elbowR.userData.hold ?? 0;
    if (this.sitting) this.body.position.y += (this.sitHeight + 0.07 - PersonBase.HIP - this.body.position.y) * k, ease(this.thighL, -1.5), ease(this.thighR, -1.5), ease(this.shinL, 1.45), ease(this.shinR, 1.45), ease(this.armL, -0.35), ease(this.elbowL, -0.9), ease(this.armR, holdA || -0.35), ease(this.elbowR, holdE || -0.9), ease(this.torso, 0.04), ease(this.torso, 0, "y"), this.torso.position.y = 0.04 + Math.sin(this.t * 1.8) * 3e-3;
    else if (this.moving) {
      let run = speed > 3;
      this.phase += dt * speed * (run ? 2.4 : 3.6);
      let p = this.phase, A = run ? 0.75 : Math.min(0.5, 0.22 + speed * 0.18), K2 = run ? 1.5 : 0.75;
      this.thighL.rotation.x = -A * Math.sin(p), this.thighR.rotation.x = A * Math.sin(p), this.shinL.rotation.x = 0.05 + K2 * Math.max(0, Math.cos(p)) * (run ? 1 : 0.9), this.shinR.rotation.x = 0.05 + K2 * Math.max(0, -Math.cos(p)) * (run ? 1 : 0.9);
      let armA = run ? 0.9 : A * 0.75;
      this.armL.rotation.x = armA * Math.sin(p), this.elbowL.rotation.x = run ? -1.4 : -0.25 - 0.25 * Math.max(0, -Math.sin(p)), this.armR.rotation.x = holdA || -armA * Math.sin(p), this.elbowR.rotation.x = holdE || (run ? -1.4 : -0.25 - 0.25 * Math.max(0, Math.sin(p))), this.body.position.y = -0.025 + Math.abs(Math.cos(p)) * (run ? 0.06 : 0.03), this.torso.rotation.y = Math.sin(p) * (run ? 0.14 : 0.07), this.torso.rotation.x = run ? 0.18 : 0.03, this.hip.rotation.y = -Math.sin(p) * 0.06;
    } else {
      let sway = Math.sin(this.t * 0.9);
      ease(this.thighL, 0.02 + sway * 0.02), ease(this.thighR, -0.02 + sway * 0.02), ease(this.shinL, 0.04), ease(this.shinR, 0.06), ease(this.hip, 0, "y"), ease(this.torso, 0), ease(this.torso, 0, "y"), this.body.position.y += (0 - this.body.position.y) * k, this.torso.position.y = 0.04 + Math.sin(this.t * 1.8) * 4e-3, this.gesture === "none" && (ease(this.armL, Math.sin(this.t * 1.1) * 0.03), ease(this.elbowL, -0.12), ease(this.armR, holdA || -Math.sin(this.t * 1.1) * 0.03), ease(this.elbowR, holdE || -0.12), this.armR.rotation.z += (-0.08 - this.armR.rotation.z) * k);
    }
    this.gesture === "talk" && !this.moving ? (ease(this.elbowR, -0.9 + Math.sin(this.t * 4) * 0.25), ease(this.armR, -0.25 + Math.sin(this.t * 2.3) * 0.1), this.head.rotation.x = Math.sin(this.t * 7) * 0.04) : this.gesture === "work" ? (ease(this.armL, -0.7 + Math.sin(this.t * 10) * 0.15), ease(this.elbowL, -0.9), ease(this.armR, -0.7 - Math.sin(this.t * 10) * 0.15), ease(this.elbowR, -0.9), this.head.rotation.x = 0.3) : this.gesture === "wave" ? (ease(this.armR, -2.7), this.armR.rotation.z = -0.2 + Math.sin(this.t * 9) * 0.3, ease(this.elbowR, -0.4)) : this.head.rotation.x += (0 - this.head.rotation.x) * k;
    let want = 0;
    if (this.lookTarget) {
      let dx = this.lookTarget.x - this.x, dz = this.lookTarget.z - this.z, rel = Math.atan2(dx, dz) - this.heading;
      rel = Math.atan2(Math.sin(rel), Math.cos(rel)), Math.abs(rel) < 1.6 && (want = Math.max(-0.9, Math.min(0.9, rel)));
    }
    this.head.rotation.y += (want - this.head.rotation.y) * Math.min(1, dt * 6);
    if (this.weary > 0) {
      let w = this.weary, slump = this.sitting ? 0.06 : 0.16;
      this.torso.rotation.x += w * slump, this.head.rotation.x += w * 0.13, this.body.position.y -= w * 0.035;
      this.yawnT -= dt;
      if (this.yawnT <= 0 && !this.moving && this.gesture === "none" && (this.yawnT = 9 + Math.random() * 11, this.yawn = 1.5), this.yawn > 0) {
        this.yawn -= dt;
        let a = Math.sin(Math.max(0, 1.5 - this.yawn) / 1.5 * Math.PI);
        this.head.rotation.x -= a * 0.4, this.armR.rotation.x -= a * 1.5, this.elbowR.rotation.x -= a * 1.1;
      }
    }
  }
  // 0 when rested, 1 when running on empty.
  setWeary(w) {
    this.weary = Math.max(0, Math.min(1, w || 0));
  }
  talk() {
    this.gesture = "talk";
  }
  quiet() {
    this.gesture = "none";
  }
  work() {
    this.gesture = "work";
  }
  wave() {
    this.gesture = "wave";
  }
  rest() {
    this.gesture = "none", this.armR.rotation.z = -0.08;
  }
  dispose() {
    this.root.removeFromParent();
  }
};
_Person.HIP = 0.93;
var Person = _Person, SKINS = ["#f6d5b8", "#ecc19c", "#dca37a", "#c68863", "#a86a45", "#8d5a3b", "#6e4632", "#4f3122"], HAIRS = [
  "#14100e",
  "#2b2320",
  "#4a3122",
  "#6d4a2b",
  "#a9713d",
  "#d1a866",
  "#8a8a8a",
  "#dedad2",
  "#7a2f22"
], OUTFITS = [
  "#3b5f8c",
  "#9b3d3d",
  "#3f7a5a",
  "#c48a2f",
  "#6b4f8f",
  "#2f6f7a",
  "#c25f7a",
  "#5c6670",
  "#d1c4a8",
  "#36404d",
  "#b9572f",
  "#7d8f45",
  "#f1efe8",
  "#1f2328"
], PANTS = ["#2d3440", "#3a3a3e", "#4b3d31", "#2c3e5c", "#5a5550", "#1f2328", "#6b6458", "#8a7b62"], STYLES = ["short", "curly", "bun", "long", "cap", "bald", "ponytail"];
function randomLook(rand = Math.random) {
  let pick2 = (a) => a[Math.floor(rand() * a.length)], hair = pick2([...STYLES, "short", "long"]), acc = rand() < 0.14 ? "glasses" : rand() < 0.07 ? "phone" : void 0;
  return {
    skin: pick2(SKINS),
    hair,
    hairColor: pick2(HAIRS),
    clothes: pick2(OUTFITS),
    pants: pick2(PANTS),
    accessory: acc,
    sleeves: rand() < 0.4 ? "short" : "long",
    bottom: (hair === "long" || hair === "bun" || hair === "ponytail") && rand() < 0.35 ? "skirt" : "pants",
    build: 0.92 + rand() * 0.2,
    height: 0.93 + rand() * 0.13
  };
}
import * as THREE5 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
import * as THREE3 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
var glassMat = new THREE3.MeshStandardMaterial({ color: "#1d2730", roughness: 0.08, metalness: 0.6 }), tireMat = new THREE3.MeshStandardMaterial({ color: "#161616", roughness: 0.9 }), rimMat = new THREE3.MeshStandardMaterial({ color: "#b9bec4", roughness: 0.3, metalness: 0.9 }), trimMat = new THREE3.MeshStandardMaterial({ color: "#1b1d20", roughness: 0.6 }), tire = new THREE3.CylinderGeometry(0.33, 0.33, 0.22, 20).rotateX(Math.PI / 2), rim = new THREE3.CylinderGeometry(0.2, 0.2, 0.23, 14).rotateX(Math.PI / 2);
function profile(points) {
  let s = new THREE3.Shape();
  s.moveTo(points[0][0], points[0][1]);
  for (let p of points.slice(1)) s.lineTo(p[0], p[1]);
  return s;
}
function extrude(points, width, bevel = 0.05) {
  let g = new THREE3.ExtrudeGeometry(profile(points), {
    depth: width - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 4
  });
  return g.translate(0, 0, -(width - bevel * 2) / 2), g.computeVertexNormals(), g;
}
var BODY = {
  sedan: {
    len: 4.5,
    w: 1.78,
    lower: [
      [-2.25, 0.3],
      [2.2, 0.3],
      [2.28, 0.55],
      [2.15, 0.82],
      [1, 0.95],
      [-1.4, 0.98],
      [-2.2, 0.9],
      [-2.3, 0.6]
    ],
    cabin: [[-1.4, 0.95], [1.05, 0.95], [0.35, 1.42], [-0.85, 1.42], [-1.55, 1]],
    axle: 1.38
  },
  hatch: {
    len: 3.9,
    w: 1.72,
    lower: [
      [-1.9, 0.3],
      [1.95, 0.3],
      [2, 0.55],
      [1.85, 0.82],
      [0.85, 0.95],
      [-1.85, 0.98],
      [-1.98, 0.6]
    ],
    cabin: [[-1.85, 0.95], [0.9, 0.95], [0.2, 1.45], [-1.6, 1.45], [-1.92, 1.05]],
    axle: 1.2
  },
  suv: {
    len: 4.7,
    w: 1.9,
    lower: [
      [-2.3, 0.38],
      [2.3, 0.38],
      [2.36, 0.65],
      [2.2, 1],
      [1.1, 1.08],
      [-2.25, 1.1],
      [-2.36, 0.7]
    ],
    cabin: [[-2.2, 1.06], [1.15, 1.06], [0.5, 1.7], [-2.1, 1.72]],
    axle: 1.45
  }
};
function makeCar(e, kind = "sedan") {
  let o = new THREE3.Group(), paint = new THREE3.MeshStandardMaterial({ color: e, roughness: 0.28, metalness: 0.55 }), add = (geo, g, x = 0, y = 0, z = 0) => {
    let mesh = new THREE3.Mesh(geo, g);
    return mesh.position.set(x, y, z), mesh.castShadow = true, mesh.receiveShadow = true, o.add(mesh), mesh;
  }, lightsF = [], lightsR = [], head = new THREE3.MeshStandardMaterial({ color: "#fff6dc", emissive: "#ffe9b0", emissiveIntensity: 0.2, roughness: 0.2 }), tail = new THREE3.MeshStandardMaterial({ color: "#6a0f0f", emissive: "#ff2a1a", emissiveIntensity: 0.25, roughness: 0.3 });
  if (kind === "truck") {
    add(new THREE3.BoxGeometry(1.9, 1.5, 2.05), paint, 2.35, 1.25, 0), add(new THREE3.BoxGeometry(0.05, 0.7, 1.8), glassMat, 3.33, 1.6, 0), add(new THREE3.BoxGeometry(4.6, 2.5, 2.2), mat("#eeeeea", 0.6), -1.1, 1.85, 0), add(new THREE3.BoxGeometry(6.6, 0.25, 1.9), trimMat, 0.1, 0.55, 0);
    for (let x of [2.6, -0.4, -2.4]) for (let z of [0.86, -0.86]) add(tire, tireMat, x, 0.38, z).scale.setScalar(1.15), add(rim, rimMat, x, 0.38, z * 1.01);
    for (let f of [0.7, -0.7]) lightsF.push(add(new THREE3.BoxGeometry(0.05, 0.16, 0.3), head, 3.32, 0.85, f)), lightsR.push(add(new THREE3.BoxGeometry(0.05, 0.18, 0.2), tail, -3.42, 0.9, f));
    return { group: o, length: 6.8, lightsF, lightsR };
  }
  let b = BODY[kind];
  add(extrude(b.lower, b.w), paint), add(extrude(b.cabin, b.w - 0.16, 0.03), glassMat);
  let roofY = kind === "suv" ? 1.71 : kind === "hatch" ? 1.44 : 1.41;
  add(new THREE3.BoxGeometry(kind === "suv" ? 2.5 : kind === "hatch" ? 1.75 : 1.25, 0.05, b.w - 0.2), paint, kind === "suv" ? -0.8 : kind === "hatch" ? -0.72 : -0.25, roofY, 0), add(new THREE3.BoxGeometry(0.12, 0.06, b.w - 0.1), trimMat, b.len / 2 - 0.02, 0.45, 0), add(new THREE3.BoxGeometry(0.12, 0.06, b.w - 0.1), trimMat, -b.len / 2 + 0.02, 0.45, 0);
  for (let f of [b.axle, -b.axle]) for (let g of [b.w / 2 - 0.12, -b.w / 2 + 0.12]) add(tire, tireMat, f, 0.33, g), add(rim, rimMat, f, 0.33, g + Math.sign(g) * 0.01);
  for (let f of [b.w / 2 - 0.32, -b.w / 2 + 0.32]) lightsF.push(add(new THREE3.BoxGeometry(0.06, 0.12, 0.34), head, b.len / 2 + 0.02, 0.72, f)), lightsR.push(add(new THREE3.BoxGeometry(0.06, 0.12, 0.3), tail, -b.len / 2 - 0.02, 0.78, f));
  for (let f of [b.w / 2 + 0.06, -b.w / 2 - 0.06]) add(new THREE3.BoxGeometry(0.15, 0.1, 0.1), paint, kind === "suv" ? 1 : 0.95, 1.05, f);
  return { group: o, length: b.len, lightsF, lightsR };
}
var CAR_COLORS = [
  "#b8252b",
  "#1f4e8c",
  "#e9e7e1",
  "#1d1f22",
  "#8a9096",
  "#c9a24a",
  "#3f6b52",
  "#5a2a3a",
  "#d5d0c4",
  "#24364f"
];
import * as THREE4 from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
function canvas(w, h) {
  let c2 = document.createElement("canvas");
  return c2.width = w, c2.height = h, [c2, c2.getContext("2d")];
}
function tex(c2, repeat) {
  let t = new THREE4.CanvasTexture(c2);
  return t.colorSpace = THREE4.SRGBColorSpace, t.anisotropy = 4, repeat && (t.wrapS = t.wrapT = THREE4.RepeatWrapping, t.repeat.set(repeat[0], repeat[1])), t;
}
var DISPLAY = '"Bricolage Grotesque", "Arial Black", system-ui, sans-serif';
function signTexture(text, bg, fg, opts = {}) {
  let w = opts.w ?? 1024, h = opts.h ?? 192, [c2, g] = canvas(w, h);
  g.fillStyle = bg, g.fillRect(0, 0, w, h), g.strokeStyle = "rgba(255,255,255,0.18)", g.lineWidth = 8, g.strokeRect(12, 12, w - 24, h - 24), g.fillStyle = fg, g.textAlign = "center", g.textBaseline = "middle";
  let size = opts.sub ? h * 0.42 : h * 0.52;
  for (g.font = `800 ${size}px ${DISPLAY}`; g.measureText(text).width > w * 0.9 && size > 20; ) size -= 4, g.font = `800 ${size}px ${DISPLAY}`;
  return g.fillText(text, w / 2, opts.sub ? h * 0.42 : h * 0.53), opts.sub && (g.globalAlpha = 0.8, g.font = `600 ${h * 0.17}px ${DISPLAY}`, g.fillText(opts.sub.toUpperCase().split("").join(" "), w / 2, h * 0.78)), tex(c2);
}
function stripeTexture(e, b, stripes = 8) {
  let [c2, g] = canvas(256, 64), sw = 256 / stripes;
  for (let i = 0; i < stripes; i++) g.fillStyle = i % 2 ? b : e, g.fillRect(i * sw, 0, sw, 64);
  return g.fillStyle = "rgba(0,0,0,0.12)", g.fillRect(0, 52, 256, 12), tex(c2);
}
function menuBoardTexture(heading, lines, note, accent) {
  let [c2, s] = canvas(1024, 512);
  s.fillStyle = "#1f2522", s.fillRect(0, 0, 1024, 512), s.strokeStyle = "#8a6b45", s.lineWidth = 22, s.strokeRect(0, 0, 1024, 512), s.fillStyle = accent, s.font = `800 58px ${DISPLAY}`, s.textAlign = "center", s.fillText(heading.toUpperCase(), 1024 / 2, 86), s.font = `500 30px ${DISPLAY}`, s.textAlign = "left";
  let rows = lines.slice(0, 8), cols = rows.length > 4 ? 2 : 1, colW = 904 / cols;
  return rows.forEach((l, i) => {
    let col = cols === 2 ? Math.floor(i / Math.ceil(rows.length / 2)) : 0, row = cols === 2 ? i % Math.ceil(rows.length / 2) : i, x = 60 + col * colW, y = 160 + row * 64;
    s.fillStyle = "#f2efe6", s.fillText(l.name + (l.isNew ? " \u2605" : ""), x, y), s.textAlign = "right", s.fillStyle = accent, s.fillText(l.price, x + colW - 30, y), s.textAlign = "left", s.fillStyle = "rgba(242,239,230,0.25)", s.fillRect(x, y + 14, colW - 30, 2);
  }), s.fillStyle = "rgba(242,239,230,0.6)", s.font = `italic 500 26px ${DISPLAY}`, s.textAlign = "center", s.fillText(note, 1024 / 2, 476), tex(c2);
}
function paperTexture(text, sub) {
  let [c2, g] = canvas(256, 256);
  return g.fillStyle = "#f4efe1", g.fillRect(0, 0, 256, 256), g.fillStyle = "#b23a2e", g.textAlign = "center", g.font = `800 52px ${DISPLAY}`, g.fillText(text, 128, 110), g.fillStyle = "#333", g.font = `600 22px ${DISPLAY}`, g.fillText(sub, 128, 160), tex(c2);
}
function skyMaterial() {
  return new THREE4.ShaderMaterial({
    side: THREE4.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE4.Color("#6fa8dc") },
      bottom: { value: new THREE4.Color("#dfeaf0") },
      sunColor: { value: new THREE4.Color("#fff2d8") },
      sunDir: { value: new THREE4.Vector3(0.3, 0.6, 0.5).normalize() },
      cloudColor: { value: new THREE4.Color("#ffffff") },
      cloudShade: { value: new THREE4.Color("#b9c4d0") },
      time: { value: 0 },
      cover: { value: 0.45 }
    },
    vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }",
    fragmentShader: `
      uniform vec3 top; uniform vec3 bottom; uniform vec3 sunColor; uniform vec3 sunDir;
      uniform vec3 cloudColor; uniform vec3 cloudShade; uniform float time; uniform float cover;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.03; a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0);
        vec3 col = mix(bottom, top, pow(clamp(h*1.25+0.05, 0.0, 1.0), 0.7));
        float sd = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (pow(sd, 6.0)*0.35 + pow(sd, 64.0)*0.6);
        col = mix(col, sunColor*1.6, smoothstep(0.9993, 0.9997, sd));
        if (d.y > 0.02) {
          vec2 uv = d.xz / (d.y + 0.12) * 1.4 + vec2(time*0.004, time*0.0015);
          float n = fbm(uv);
          float c = smoothstep(1.0 - cover, 1.0 - cover + 0.32, n);
          float shade = fbm(uv + 0.6);
          vec3 cc = mix(cloudColor, cloudShade, smoothstep(0.35, 0.8, shade));
          cc += sunColor * pow(sd, 8.0) * 0.4;
          col = mix(col, cc, c * smoothstep(0.02, 0.25, d.y) * 0.92);
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`
  });
}
function seededRand(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = s * 1664525 + 1013904223 >>> 0, s / 4294967296);
}
function normalFrom(height, w, h, strength) {
  let [c2, s] = canvas(w, h), img = s.createImageData(w, h), H = (x, y) => height[(y + h) % h * w + (x + w) % w];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, c = Math.hypot(dx, dy, 1), v = (y * w + x) * 4;
    img.data[v] = (-dx / c * 0.5 + 0.5) * 255, img.data[v + 1] = (dy / c * 0.5 + 0.5) * 255, img.data[v + 2] = (1 / c * 0.5 + 0.5) * 255, img.data[v + 3] = 255;
  }
  s.putImageData(img, 0, 0);
  let t = new THREE4.CanvasTexture(c2);
  return t.colorSpace = THREE4.NoColorSpace, t.wrapS = t.wrapT = THREE4.RepeatWrapping, t.anisotropy = 4, t;
}
function surface(size, seed, strength, paint) {
  let [c2, s] = canvas(size, size), img = s.createImageData(size, size), height = new Float32Array(size * size), i = seededRand(seed);
  paint({
    rand: i,
    size,
    put: (x, y, rgb, ht) => {
    let i2 = y * size + x;
    img.data[i2 * 4] = rgb[0], img.data[i2 * 4 + 1] = rgb[1], img.data[i2 * 4 + 2] = rgb[2], img.data[i2 * 4 + 3] = 255, height[i2] = ht;
  }
  }), s.putImageData(img, 0, 0);
  let map = new THREE4.CanvasTexture(c2);
  return map.colorSpace = THREE4.SRGBColorSpace, map.wrapS = map.wrapT = THREE4.RepeatWrapping, map.anisotropy = 8, { map, normalMap: normalFrom(height, size, size, strength) };
}
var rgbOf = (hex) => {
  let c2 = new THREE4.Color(hex);
  return [c2.r * 255, c2.g * 255, c2.b * 255];
}, clamp255 = (v) => Math.max(0, Math.min(255, v)), jitter = (rgb, k, n) => [clamp255(rgb[0] * k + n), clamp255(rgb[1] * k + n), clamp255(rgb[2] * k + n)];
function vnoise(seed) {
  let t = seededRand(seed), N2 = 256, perm = new Float32Array(N2 * N2);
  for (let s = 0; s < perm.length; s++) perm[s] = t();
  let at = (x, y) => perm[(y & N2 - 1) * N2 + (x & N2 - 1)];
  return (x, y) => {
    let xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
}
var cache = /* @__PURE__ */ new Map();
function cached(key, make) {
  let s = cache.get(key);
  return s || (s = make(), cache.set(key, s)), s;
}
function bricks(color) {
  return cached(`brick${color}`, () => surface(512, 11, 2.2, ({ put, rand, size }) => {
    let base = rgbOf(color), mortar = rgbOf("#cbc3b6"), bw = 64, bh = 24, i = 3, shades = [];
    for (let f = 0; f < 400; f++) shades.push(0.78 + rand() * 0.4);
    let n = vnoise(3);
    for (let y = 0; y < size; y++) {
      let row = Math.floor(y / bh), off = row % 2 * (bw / 2);
      for (let v = 0; v < size; v++) {
        let bx = Math.floor((v + off) / bw), inX = (v + off) % bw, inY = y % bh, isMortar = inX < i || inY < i, grain = n(v * 0.35, y * 0.35) * 26 - 13;
        if (isMortar) put(v, y, jitter(mortar, 0.92, grain * 0.6), 40 + grain);
        else {
          let k = shades[(row * 13 + bx * 7) % shades.length], edge = Math.min(inX - i, bw - inX, inY - i, bh - inY);
          put(v, y, jitter(base, k, grain), 170 + Math.min(edge, 4) * 12 + grain * 0.8);
        }
      }
    }
  }));
}
function stoneBlocks(color) {
  return cached(`stone${color}`, () => surface(512, 23, 1.6, ({ put, rand, size }) => {
    let base = rgbOf(color), s = vnoise(5), bw = 128, bh = 64, shades = [];
    for (let i = 0; i < 64; i++) shades.push(0.9 + rand() * 0.16);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let row = Math.floor(y / bh), off = row % 2 * (bw / 2), inX = (x + off) % bw, inY = y % bh, joint = inX < 3 || inY < 3, g = s(x * 0.08, y * 0.08) * 20 + s(x * 0.6, y * 0.6) * 10 - 15, k = shades[(row * 5 + Math.floor((x + off) / bw)) % shades.length];
      put(x, y, jitter(base, joint ? 0.72 : k, g), joint ? 30 : 180 + g);
    }
  }));
}
function concreteSlabs(color = "#c9c3b8") {
  return cached(`slab${color}`, () => surface(512, 31, 2.4, ({ put, size }) => {
    let base = rgbOf(color), a = vnoise(7), n2 = vnoise(8), tile = 256;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let jx = x % tile, jy = y % tile, joint = jx < 3 || jy < 3, stain = a(x * 0.012, y * 0.012), speck = n2(x * 0.9, y * 0.9), g = (stain - 0.5) * 22 + (speck - 0.5) * 8;
      put(x, y, jitter(base, joint ? 0.68 : 0.96 + (stain - 0.5) * 0.12, g), joint ? 20 : 150 + speck * 10);
    }
  }));
}
// The basketball court's painted surface (a texture, so it is one stable layer, not loose lines on asphalt).
// 80 px per metre; the canvas covers world x 12..26, z 31.6..44.4.
function courtTexture() {
  return cached("court", () => {
    const S = 80, W = 14 * S, H = 12.8 * S;
    const c = document.createElement("canvas");
    c.width = W, c.height = H;
    const g = c.getContext("2d");
    const X = (x) => (x - 12) * S, Z = (z) => (z - 31.6) * S;
    g.fillStyle = "#2f6f93", g.fillRect(0, 0, W, H);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // fixed seed: the speckle never changes
    for (let i = 0; i < 5200; i++) g.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "0,0,0"},${0.02 + rnd() * 0.04})`, g.fillRect(rnd() * W, rnd() * H, 2, 2);
    g.fillStyle = "#c4553d";
    for (const [z0, z1] of [[31.6, 35], [41, 44.4]]) g.fillRect(X(17.2), Z(z0), 3.6 * S, (z1 - z0) * S);
    g.strokeStyle = "#f4f2ea", g.fillStyle = "#f4f2ea", g.lineWidth = 7, g.lineJoin = "miter";
    g.strokeRect(X(12.1), Z(31.6), 13.8 * S, 12.8 * S);
    g.beginPath(), g.moveTo(X(12.1), Z(38)), g.lineTo(X(25.9), Z(38)), g.stroke();
    g.beginPath(), g.arc(X(19), Z(38), 0.9 * S, 0, Math.PI * 2), g.stroke();
    g.globalAlpha = 0.85, g.font = `bold ${0.5 * S}px sans-serif`, g.textAlign = "center", g.fillText("BIZ", X(19), Z(38) + 0.18 * S), g.globalAlpha = 1;
    const end = (north) => {
      g.save();
      if (!north) g.translate(0, Z(38) * 2), g.scale(1, -1);
      g.strokeRect(X(17.2), Z(31.6), 3.6 * S, 3.4 * S);
      g.beginPath(), g.arc(X(19), Z(35), 1.3 * S, 0, Math.PI), g.stroke();
      g.setLineDash([14, 14]), g.beginPath(), g.arc(X(19), Z(35), 1.3 * S, Math.PI, Math.PI * 2), g.stroke(), g.setLineDash([]);
      const dz = 31.6 - 32.5, dx = Math.sqrt(4.3 * 4.3 - dz * dz);
      g.beginPath(), g.arc(X(19), Z(32.5), 4.3 * S, Math.atan2(dz, dx), Math.PI - Math.atan2(dz, dx)), g.stroke();
      g.restore();
    };
    end(true), end(false);
    const t = new THREE5.CanvasTexture(c);
    return t.colorSpace = THREE5.SRGBColorSpace, t.anisotropy = 8, t;
  });
}
function asphalt() {
  return cached("asphalt", () => surface(512, 41, 1.6, ({ put, size }) => {
    let base = rgbOf("#3e4146"), A = vnoise(9), n2 = vnoise(10), n3 = vnoise(12);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let agg = n2(x * 1.3, y * 1.3), patch = A(x * 0.01, y * 0.01), crack = Math.abs(n3(x * 0.03, y * 0.03) - 0.5) < 6e-3 ? 1 : 0, g = (agg - 0.5) * 16 + (patch - 0.5) * 16 - crack * 20;
      put(x, y, jitter(base, 0.95, g), 120 + agg * 35 - crack * 60);
    }
  }));
}
function qs(color) {
  return cached(`planks${color}`, () => surface(512, 51, 1.8, ({ put, rand, size }) => {
    let base = rgbOf(color), s = vnoise(13), ph = 64, tones = [];
    for (let i = 0; i < 64; i++) tones.push(0.8 + rand() * 0.35);
    for (let y = 0; y < size; y++) {
      let row = Math.floor(y / ph), off = row * 197 % size;
      for (let x = 0; x < size; x++) {
        let seg = Math.floor((x + off) % size / 256), seam = y % ph < 2 || (x + off) % 256 < 2, grain = Math.sin((y + s(x * 0.02, y * 0.15) * 30) * 0.9) * 0.5 + 0.5, k = tones[(row * 3 + seg) % tones.length] * (0.9 + grain * 0.14);
        put(x, y, jitter(base, seam ? 0.55 : k, (s(x * 0.5, y * 0.5) - 0.5) * 10), seam ? 30 : 160 + grain * 25);
      }
    }
  }));
}
function mo(e, b, o = 8) {
  return cached(`tiles${e}${b}${o}`, () => surface(512, 61, 2, ({ put, size }) => {
    let A = rgbOf(e), B = rgbOf(b), grout = rgbOf("#b8b4ac"), s = size / o, nz = vnoise(15);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let ix = Math.floor(x / s), iy = Math.floor(y / s), gx = x % s, gy = y % s, g = gx < 2 || gy < 2, col = (ix + iy) % 2 ? A : B, v = (nz(x * 0.2, y * 0.2) - 0.5) * 10;
      put(x, y, g ? jitter(grout, 0.9, v) : jitter(col, 1, v), g ? 40 : 200 + v);
    }
  }));
}
function grass() {
  return cached("grass", () => surface(512, 71, 1.4, ({ put, size }) => {
    let o = vnoise(17), n2 = vnoise(18), n3 = vnoise(19), a = rgbOf("#6d8f4a"), b = rgbOf("#8aa85c"), d = rgbOf("#5b7a3c");
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let big = o(x * 0.015, y * 0.015), blade = n2(x * 1.6, y * 0.5), fine = n3(x * 3, y * 3), col = [0, 1, 2].map((k) => a[k] * (1 - big) + b[k] * big), mixd = blade > 0.7 ? d : col;
      put(x, y, jitter(mixd, 0.9 + fine * 0.2, 0), 100 + blade * 100 + fine * 30);
    }
  }));
}
function plaster(color) {
  return cached(`plaster${color}`, () => surface(256, 81, 1, ({ put, size }) => {
    let base = rgbOf(color), a = vnoise(21), n2 = vnoise(22);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let v = a(x * 0.05, y * 0.05) * 0.6 + n2(x * 0.5, y * 0.5) * 0.4;
      put(x, y, jitter(base, 0.95 + v * 0.08, 0), 120 + v * 60);
    }
  }));
}
function ll(color) {
  return cached(`carpet${color}`, () => surface(256, 91, 0.8, ({ put, size }) => {
    let base = rgbOf(color), a = vnoise(25);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let v = a(x * 1.5, y * 1.5);
      put(x, y, jitter(base, 0.9 + v * 0.2, 0), 120 + v * 80);
    }
  }));
}
function pbr(e, repeat, opts = {}) {
  let map = e.map.clone(), nm = e.normalMap.clone();
  for (let t of [map, nm]) t.repeat.set(repeat[0], repeat[1]), t.needsUpdate = true;
  let m = new THREE4.MeshStandardMaterial({
    color: opts.color ?? "#ffffff",
    map,
    normalMap: nm,
    roughness: opts.rough ?? 0.9,
    metalness: opts.metal ?? 0
  });
  return m.normalScale.set(opts.normal ?? 1, opts.normal ?? 1), m;
}
function uvBox(w, h, d, scale) {
  let g = new THREE5.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    let k = f * 4 + i;
    uv.setXY(k, uv.getX(k) * dims[f][0] / scale, uv.getY(k) * dims[f][1] / scale);
  }
  return g;
}
var matCache2 = /* @__PURE__ */ new Map();
function cachedMat(key, make) {
  let m = matCache2.get(key);
  return m || (m = make(), matCache2.set(key, m)), m;
}
var j = {
  brick: (c2) => cachedMat(`b${c2}`, () => pbr(bricks(c2), [1, 1], { rough: 0.92, normal: 1.2 })),
  stone: (c2) => cachedMat(`s${c2}`, () => pbr(stoneBlocks(c2), [1, 1], { rough: 0.85 })),
  plaster: (c2) => cachedMat(`p${c2}`, () => pbr(plaster(c2), [1, 1], { rough: 0.95, normal: 0.3 })),
  slab: () => cachedMat("slab", () => pbr(concreteSlabs(), [1, 1], { rough: 0.95 })),
  asphalt: () => cachedMat("asph", () => pbr(asphalt(), [1, 1], { rough: 0.95, normal: 0.8 })),
  grass: () => cachedMat("grass", () => pbr(grass(), [1, 1], { rough: 1, normal: 0.7 })),
  iron: () => mat("#22262a", 0.55, 0.6),
  trim: (c2) => mat(c2, 0.6)
}, rt = { brick: 1.75, stone: 3.2, plaster: 2.2, slab: 3, asphalt: 7, grass: 5 }, ROT = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
function local(w, x, z, facing) {
  let g = new THREE5.Group();
  return g.position.set(x, 0, z), g.rotation.y = ROT[facing], w.scene.add(g), g;
}
function Re(e, b) {
  let o = local(e, b.x, b.z, b.facing), floorH = 3.1, groundH = b.groundH ?? 4, height = groundH + (b.floors - 1) * floorH, wallMat = b.wall === "brick" ? j.brick(b.color) : b.wall === "stone" ? j.stone(b.color) : j.plaster(b.color), scale = b.wall === "brick" ? rt.brick : b.wall === "stone" ? rt.stone : rt.plaster, trim = j.trim(b.trim ?? "#e9e3d6"), body = new THREE5.Mesh(uvBox(b.width, height, b.depth, scale), wallMat);
  body.position.set(0, height / 2, -b.depth / 2), body.castShadow = body.receiveShadow = true, o.add(body);
  let c2 = Math.cos(ROT[b.facing]), s = Math.sin(ROT[b.facing]), corners = [[-b.width / 2, 0], [b.width / 2, 0], [-b.width / 2, -b.depth], [b.width / 2, -b.depth]].map(([lx, lz]) => [b.x + lx * c2 + lz * s, b.z - lx * s + lz * c2]), xs = corners.map((p) => p[0]), zs = corners.map((p) => p[1]);
  e.collider(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)), e.mapRects.push({
    x0: Math.min(...xs),
    z0: Math.min(...zs),
    x1: Math.max(...xs),
    z1: Math.max(...zs),
    kind: "building",
    label: b.label
  }), e.occluders.push({
    x0: Math.min(...xs),
    z0: Math.min(...zs),
    x1: Math.max(...xs),
    z1: Math.max(...zs),
    h: height + 0.6
  });
  let bays = b.bays ?? Math.max(2, Math.round(b.width / 2.8)), bayW = b.width / bays;
  for (let f = 1; f < b.floors; f++) {
    let y = groundH + (f - 1) * floorH + 0.75;
    for (let i = 0; i < bays; i++) {
      let C = -b.width / 2 + bayW * (i + 0.5), lit = (i * 7 + f * 3 + Math.round(b.x)) % 5 < 2, ww = Math.min(1.3, bayW * 0.55), wh = 1.65;
      e.box(ww, wh, 0.04, lit ? e.windowLit : e.windowDark, C, y, 0.01, o, false), e.box(ww + 0.16, 0.08, 0.1, trim, C, y + wh, 0.04, o, false), e.box(ww + 0.22, 0.07, 0.16, trim, C, y - 0.07, 0.06, o, false), e.box(0.07, wh, 0.08, trim, C - ww / 2 - 0.03, y, 0.03, o, false), e.box(0.07, wh, 0.08, trim, C + ww / 2 + 0.03, y, 0.03, o, false), e.box(ww, 0.05, 0.05, trim, C, y + wh * 0.55, 0.03, o, false), b.wall === "brick" && e.box(ww + 0.3, 0.18, 0.06, j.trim("#cfc5b4"), C, y + wh + 0.08, 0.02, o, false);
    }
    b.wall !== "plaster" && e.box(b.width, 0.12, 0.08, trim, 0, groundH + (f - 1) * floorH, 0.03, o, false);
  }
  if (b.cornice !== false) {
    e.box(b.width + 0.4, 0.32, 0.5, trim, 0, height - 0.32, 0.12, o), e.box(b.width + 0.25, 0.14, 0.3, trim, 0, height - 0.5, 0.06, o, false);
    for (let h = -b.width / 2 + 0.3; h <= b.width / 2 - 0.2; h += 0.55) e.box(0.12, 0.2, 0.22, trim, h, height - 0.56, 0.12, o, false);
  }
  if (e.box(b.width, 0.6, 0.18, wallMat, 0, height, -0.09, o), e.box(b.width, 0.6, 0.18, wallMat, 0, height, -b.depth + 0.09, o), e.box(0.18, 0.6, b.depth, wallMat, -b.width / 2 + 0.09, height, -b.depth / 2, o), e.box(0.18, 0.6, b.depth, wallMat, b.width / 2 - 0.09, height, -b.depth / 2, o), e.box(b.width - 0.3, 0.05, b.depth - 0.3, mat("#5d5a55", 0.95), 0, height, -b.depth / 2, o, false), e.box(1.6, 0.9, 1.1, mat("#a7abae", 0.45, 0.5), -b.width / 4, height, -b.depth * 0.6, o), b.waterTower) {
    let tw = new THREE5.Group();
    tw.position.set(b.width / 4, height, -b.depth * 0.5), o.add(tw);
    let wood = mat("#6e5038", 0.85);
    for (let [lx, lz] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) e.box(0.12, 2.4, 0.12, j.iron(), lx, 0, lz, tw, false);
    e.cyl(1.25, 1.25, 2.6, wood, 0, 2.4, 0, tw, 18);
    let roofCone = new THREE5.Mesh(new THREE5.ConeGeometry(1.4, 1, 18), mat("#4a3a2c", 0.8));
    roofCone.position.y = 5.5, roofCone.castShadow = true, tw.add(roofCone);
  }
  if (b.storefront !== false) {
    let sf2 = b.storefront ?? {}, glassH = groundH - 1.5;
    e.box(b.width - 0.6, 0.45, 0.14, trim, 0, 0, 0.04, o), e.box(b.width - 0.8, glassH, 0.04, sf2.dark ? e.windowDark : e.shopGlassOut, 0, 0.45, 0.02, o, false);
    for (let B = -b.width / 2 + 0.3; B <= b.width / 2 - 0.29; B += (b.width - 0.6) / Math.max(2, Math.round(b.width / 2.2))) e.box(0.09, glassH + 0.05, 0.1, trim, B, 0.45, 0.06, o, false);
    if (e.box(b.width - 0.4, 0.12, 0.14, trim, 0, 0.45 + glassH, 0.06, o, false), e.box(b.width - 0.2, 0.9, 0.12, j.trim(b.trim ?? "#2b2a28"), 0, groundH - 0.95, 0.07, o), sf2.sign) {
      let sign = new THREE5.Mesh(new THREE5.PlaneGeometry(Math.min(b.width - 1.2, 8.5), 0.62), new THREE5.MeshStandardMaterial({
        map: sf2.sign,
        roughness: 0.55,
        emissive: "#ffffff",
        emissiveMap: sf2.sign,
        emissiveIntensity: 0
      }));
      sign.position.set(0, groundH - 0.5, 0.14), o.add(sign), e.signMats.push(sign.material);
    }
    if (sf2.door !== void 0 && (e.box(1.3, 2.4, 0.06, mat("#2a2522", 0.5), sf2.door, 0, 0.05, o, false), e.box(1, 1.6, 0.02, e.windowDark, sf2.door, 0.55, 0.09, o, false)), sf2.awning) {
      let awn = new THREE5.MeshStandardMaterial({ map: stripeTexture(sf2.awning, "#f3efe6", 12), roughness: 0.9, side: THREE5.DoubleSide }), a = new THREE5.Mesh(new THREE5.PlaneGeometry(b.width - 1, 1.3), awn);
      a.position.set(0, groundH - 1.55, 0.62), a.rotation.x = -Math.PI / 2 + 0.55, a.castShadow = true, o.add(a);
    }
  } else for (let h = 0; h < bays; h++) {
    let w = -b.width / 2 + bayW * (h + 0.5);
    e.box(Math.min(1.3, bayW * 0.55), 1.6, 0.04, e.windowDark, w, 1.1, 0.01, o, false), e.box(Math.min(1.3, bayW * 0.55) + 0.2, 0.07, 0.16, trim, w, 1.03, 0.06, o, false);
  }
  if (b.stoop) {
    let st = j.stone("#b8ad99");
    for (let k = 0; k < 4; k++) e.box(1.8, 0.18 * (k + 1), 0.32, st, 0, 0, 0.16 + (3 - k) * 0.32, o);
    e.box(1.4, 2.5, 0.08, mat("#3a2a20", 0.55), 0, 0.72, 0.02, o, false), e.box(0.05, 0.9, 1.3, j.iron(), -0.9, 0.72, 0.7, o, false), e.box(0.05, 0.9, 1.3, j.iron(), 0.9, 0.72, 0.7, o, false);
  }
  if (b.fireEscape && b.floors > 2) {
    let iron = j.iron(), fx = -b.width / 2 + bayW * 1;
    for (let B = 1; B < b.floors; B++) {
      let C = groundH + (B - 1) * floorH - 0.05;
      e.box(bayW * 1.6, 0.06, 1, iron, fx, C, 0.55, o, false), e.box(bayW * 1.6, 0.04, 0.04, iron, fx, C + 0.95, 1.03, o, false);
      for (let px = -bayW * 0.8; px <= bayW * 0.8; px += 0.35) e.box(0.025, 0.95, 0.025, iron, fx + px, C, 1.03, o, false);
      if (B < b.floors - 1) {
        let stair = e.box(0.6, 0.05, Math.hypot(floorH, bayW * 1.2), iron, fx, C + floorH / 2, 0.55, o, false);
        stair.rotation.set(0, Math.PI / 2, 0), stair.rotation.z = Math.atan2(floorH, bayW * 1.2), stair.position.y = C + floorH / 2;
      }
    }
  }
  return { group: o, height };
}
function Ot(w, x, z, A = 1, pit = true) {
  let trunk = mat("#5a4332", 0.95);
  w.cyl(0.1 * A, 0.17 * A, 2.6 * A, trunk, x, 0, z, w.scene, 9);
  let br = w.cyl(0.05 * A, 0.08 * A, 1.4 * A, trunk, x + 0.35 * A, 1.9 * A, z, w.scene, 7);
  br.rotation.z = -0.6;
  let br2 = w.cyl(0.05 * A, 0.08 * A, 1.2 * A, trunk, x - 0.3 * A, 2.1 * A, z + 0.2 * A, w.scene, 7);
  br2.rotation.z = 0.7;
  let seed = Math.abs(Math.round(x * 13 + z * 7)), crown = new THREE5.Group();
  w.scene.add(crown), w.crowns.push({ g: crown, x, y: 3.6 * A, z, r: 2.2 * A });
  for (let k = 0; k < 6; k++) {
    let a = k / 6 * Math.PI * 2 + seed, r = (k === 0 ? 0 : 0.85) * A, blob = new THREE5.Mesh(w.foliageGeo[(seed + k) % w.foliageGeo.length], w.foliage[(seed + k) % 3]);
    blob.position.set(x + Math.cos(a) * r, (3.3 + k % 3 * 0.35 + (k === 0 ? 0.6 : 0)) * A, z + Math.sin(a) * r), blob.scale.setScalar((k === 0 ? 1.25 : 0.95 + k % 2 * 0.2) * A), blob.rotation.y = a, blob.castShadow = true, blob.receiveShadow = true, crown.add(blob);
  }
  w.collider(x - 0.22, z - 0.22, x + 0.22, z + 0.22), pit && w.box(1.2, 0.04, 1.2, mat("#4b3a2c", 1), x, 0, z, w.scene, false);
}
function streetLamp(w, x, z, armDir, withLight = false) {
  let iron = j.iron();
  w.cyl(0.07, 0.11, 6.2, iron, x, 0, z, w.scene, 10), w.cyl(0.16, 0.18, 0.5, iron, x, 0, z, w.scene, 10);
  let arm = w.box(1.6, 0.07, 0.07, iron, x + armDir[0] * 0.8, 6.05, z + armDir[1] * 0.8, w.scene, false);
  arm.rotation.y = Math.atan2(-armDir[1], armDir[0]);
  let head = w.box(0.7, 0.14, 0.32, iron, x + armDir[0] * 1.55, 5.98, z + armDir[1] * 1.55);
  head.rotation.y = arm.rotation.y;
  let lens = w.box(0.55, 0.04, 0.24, w.bulbMat, x + armDir[0] * 1.55, 5.9, z + armDir[1] * 1.55, w.scene, false);
  if (lens.rotation.y = arm.rotation.y, w.collider(x - 0.14, z - 0.14, x + 0.14, z + 0.14), withLight) {
    let l = new THREE5.PointLight("#ffcf8a", 0, 16, 1.4);
    l.position.set(x + armDir[0] * 1.55, 5.7, z + armDir[1] * 1.55), w.scene.add(l), w.streetLights.push(l);
  }
}
function hydrant(w, x, z) {
  let red = mat("#b3261e", 0.5, 0.2);
  w.cyl(0.13, 0.15, 0.62, red, x, 0, z, w.scene, 12), w.cyl(0.16, 0.16, 0.08, red, x, 0.6, z, w.scene, 12);
  let cap = new THREE5.Mesh(new THREE5.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), red);
  cap.position.set(x, 0.68, z), w.scene.add(cap);
  let nub = w.cyl(0.05, 0.05, 0.36, red, x, 0.4, z, w.scene, 8);
  nub.rotation.z = Math.PI / 2, w.collider(x - 0.18, z - 0.18, x + 0.18, z + 0.18);
}
function trashCan(w, x, z) {
  w.cyl(0.26, 0.24, 0.95, mat("#2f4a3a", 0.6, 0.3), x, 0, z, w.scene, 14), w.cyl(0.28, 0.28, 0.06, mat("#24382c", 0.5, 0.3), x, 0.95, z, w.scene, 14), w.collider(x - 0.28, z - 0.28, x + 0.28, z + 0.28);
}
function vendingMachine(w, x, z, rot) {
  let g = new THREE5.Group();
  g.position.set(x, 0, z), g.rotation.y = rot, w.scene.add(g);
  let shell = mat("#b8362f", 0.6, 0.1), trim = mat("#20242a", 0.5, 0.4);
  w.box(1.1, 1.95, 0.6, shell, 0, 0, 0, g), w.box(1.16, 0.12, 0.66, trim, 0, 1.95, 0, g), w.box(1.16, 0.1, 0.66, trim, 0, -0.02, 0, g);
  // the lit window, with three rows of cans behind it
  let glass = new THREE5.MeshStandardMaterial({ color: "#13202b", roughness: 0.25, emissive: "#2b4b63", emissiveIntensity: 0.55 });
  w.box(0.82, 1.18, 0.04, glass, 0, 0.6, 0.31, g);
  let cans = ["#e8c54a", "#5fa364", "#d2603a", "#4f7fc0"];
  for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 4; c2++) w.box(0.13, 0.2, 0.05, mat(cans[(r + c2) % 4], 0.5), -0.3 + c2 * 0.2, 0.72 + r * 0.33, 0.33, g, false);
  w.box(0.3, 0.5, 0.05, mat("#171b20", 0.6), 0.32, 0.18, 0.31, g, false), w.box(0.22, 0.06, 0.05, mat("#2a2f36", 0.5), 0.32, 1.42, 0.31, g, false);
  return w.collider(x - 0.62, z - 0.38, x + 0.62, z + 0.38), w.clickables.push(g), g;
}
function bench(w, x, z, h) {
  let g = new THREE5.Group();
  g.position.set(x, 0, z), g.rotation.y = h, w.scene.add(g);
  let wood = mat("#8a5a3a", 0.8), iron = j.iron();
  for (let k = 0; k < 3; k++) w.box(1.8, 0.04, 0.13, wood, 0, 0.44, -0.16 + k * 0.16, g);
  for (let i = 0; i < 2; i++) w.box(1.8, 0.11, 0.035, wood, 0, 0.58 + i * 0.15, -0.26, g);
  for (let lx of [-0.8, 0.8]) w.box(0.06, 0.44, 0.48, iron, lx, 0, 0, g), w.box(0.05, 0.45, 0.05, iron, lx, 0.44, -0.26, g);
  let cs = Math.abs(Math.sin(h)) > 0.5;
  return w.collider(x - (cs ? 0.3 : 0.95), z - (cs ? 0.95 : 0.3), x + (cs ? 0.3 : 0.95), z + (cs ? 0.95 : 0.3)), g;
}
function signPost(w, x, z, A, b) {
  let iron = j.iron();
  w.cyl(0.04, 0.05, 3.2, iron, x, 0, z, w.scene, 8);
  let green = (t, rot, y) => {
    let m = new THREE5.Mesh(new THREE5.BoxGeometry(1.1, 0.24, 0.03), [
      mat("#1f5c3a"),
      mat("#1f5c3a"),
      mat("#1f5c3a"),
      mat("#1f5c3a"),
      new THREE5.MeshStandardMaterial({ map: signTexture(t, "#1f5c3a", "#f4f2ea", { w: 512, h: 112 }) }),
      new THREE5.MeshStandardMaterial({ map: signTexture(t, "#1f5c3a", "#f4f2ea", { w: 512, h: 112 }) })
    ]);
    m.position.set(x, y, z), m.rotation.y = rot, w.scene.add(m);
  };
  green(A, 0, 3), green(b, Math.PI / 2, 2.72);
}
function signal(w, x, y, z, rotY, s) {
  let r = new THREE5.Group();
  r.position.set(x, y, z), r.rotation.y = rotY, w.scene.add(r), w.box(0.32, 0.95, 0.26, mat("#1d1f21", 0.5, 0.3), 0, 0, 0, r);
  let lens = (c2, yy) => {
    let m = new THREE5.MeshStandardMaterial({ color: "#202020", emissive: c2, emissiveIntensity: 0.05 }), l = new THREE5.Mesh(new THREE5.CircleGeometry(0.1, 16), m);
    return l.position.set(0, yy, 0.135), r.add(l), m;
  }, i = lens("#ff2a1a", 0.78), yl2 = lens("#ffb21a", 0.48), gn = lens("#2aff7a", 0.18);
  w.signals.push({ axis: s, r: i, y: yl2, g: gn });
  for (let yy of [0.78, 0.48, 0.18]) w.box(0.26, 0.03, 0.12, mat("#1d1f21", 0.5), 0, yy + 0.12, 0.17, r, false);
  return r;
}
function trafficPole(w, x, z, armX, armZ, len, heads) {
  let iron = mat("#5c6166", 0.4, 0.6);
  w.cyl(0.11, 0.14, 6.4, iron, x, 0, z, w.scene, 12);
  let arm = w.box(len, 0.12, 0.12, iron, x + armX * len / 2, 6, z + armZ * len / 2, w.scene, false);
  arm.rotation.y = Math.atan2(-armZ, armX), heads.forEach((h, i) => signal(w, x + armX * (len - 0.6 - i * 2.8), 5.35, z + armZ * (len - 0.6 - i * 2.8), h.rot, h.axis)), signal(w, x, 3, z, heads[0].rot, heads[0].axis), w.collider(x - 0.16, z - 0.16, x + 0.16, z + 0.16);
}
function parkedCar(w, x, z, rot, kind, color) {
  let car = makeCar(color, kind);
  car.group.position.set(x, z > 4 && z < 12 || x > 34 && x < 42 ? -0.12 : 0, z), car.group.rotation.y = rot, w.scene.add(car.group);
  let along = Math.abs(Math.cos(rot)) > 0.5, hl2 = car.length / 2, hw = 1;
  w.collider(x - (along ? hl2 : hw), z - (along ? hw : hl2), x + (along ? hl2 : hw), z + (along ? hw : hl2));
}
function hl(e) {
  let t = e.opts.location, o = (h) => t === "low" ? h : t === "average" ? h + 1 : h + 3, A = new THREE5.Mesh(new THREE5.PlaneGeometry(700, 700), mat("#7d8a6a", 1));
  A.rotation.x = -Math.PI / 2, A.position.y = -0.16, A.receiveShadow = true, e.scene.add(A);
  let a = j.slab(), s = [[-110, -80, 34, 4], [42, -80, 110, 4], [-110, 12, 34, 90], [42, 12, 110, 90]];
  for (let [h, w, B, C] of s) {
    let x = new THREE5.Mesh(uvBox(B - h, 0.16, C - w, rt.slab), a);
    x.position.set((h + B) / 2, -0.08, (w + C) / 2), x.receiveShadow = true, e.scene.add(x);
  }
  let r = j.asphalt(), n = (h, w, B, C) => {
    let x = new THREE5.Mesh(uvBox(B - h, 0.04, C - w, rt.asphalt), r);
    x.position.set((h + B) / 2, -0.14, (w + C) / 2), x.receiveShadow = true, e.scene.add(x), e.mapRects.push({ x0: h, z0: w, x1: B, z1: C, kind: "road" });
  };
  n(-110, 4, 110, 12), n(34, -80, 42, 4), n(34, 12, 42, 90);
  let i = mat("#a9a49a", 0.8), l = (h, w, B, C) => e.box(Math.max(0.18, B - h), 0.17, Math.max(0.18, C - w), i, (h + B) / 2, -0.15, (w + C) / 2, e.scene, false);
  l(-110, 3.9, 34, 4), l(42, 3.9, 110, 4), l(-110, 12, 34, 12.1), l(42, 12, 110, 12.1), l(33.9, -80, 34, 4), l(42, -80, 42.1, 4), l(33.9, 12, 34, 90), l(42, 12, 42.1, 90), e.mapRects.push({ x0: -110, z0: 1, x1: 110, z1: 4, kind: "walk" }, { x0: -110, z0: 12, x1: 110, z1: 15, kind: "walk" }, { x0: 31, z0: -80, x1: 34, z1: 90, kind: "walk" }, { x0: 42, z0: -80, x1: 45, z1: 90, kind: "walk" });
  let u = mat("#e2b93b", 0.6), f = mat("#eeeae0", 0.6);
  for (let [h, w] of [[-110, 30], [46, 110]]) e.box(w - h, 0.01, 0.1, u, (h + w) / 2, -0.115, 7.88, e.scene, false), e.box(w - h, 0.01, 0.1, u, (h + w) / 2, -0.115, 8.12, e.scene, false);
  for (let [h, w] of [[-80, 0], [16, 90]]) e.box(0.1, 0.01, w - h, u, 37.88, -0.115, (h + w) / 2, e.scene, false), e.box(0.1, 0.01, w - h, u, 38.12, -0.115, (h + w) / 2, e.scene, false);
  let g = (h, w, B, C) => {
    for (let x = -C / 2 + 0.3; x < C / 2; x += 0.9) e.box(B ? 0.5 : 2.6, 0.01, B ? 2.6 : 0.5, f, B ? h + x : h, -0.112, B ? w : w + x, e.scene, false);
  };
  g(9, 8, false, 7.6), g(32, 8, false, 7.6), g(44, 8, false, 7.6), g(38, 2.2, true, 7.6), g(38, 13.8, true, 7.6), e.box(0.35, 0.01, 3.8, f, 30.2, -0.112, 10, e.scene, false), e.box(0.35, 0.01, 3.8, f, 45.8, -0.112, 6, e.scene, false), e.box(3.8, 0.01, 0.35, f, 36, -0.112, 0.4, e.scene, false), e.box(3.8, 0.01, 0.35, f, 40, -0.112, 15.6, e.scene, false);
  for (let [h, w] of [[-30, 8], [18, 6.5], [38, -20], [60, 10]]) {
    let B = e.cyl(0.35, 0.35, 0.02, mat("#2a2b2c", 0.6, 0.6), h, -0.12, w, e.scene, 18);
    B.castShadow = false;
  }
  {
    let h = j.stone("#d8d0c0"), w = Re(e, {
      x: -55,
      z: -4,
      facing: "S",
      width: 22,
      depth: 16,
      floors: o(3),
      wall: "stone",
      color: "#d8d0c0",
      trim: "#cfc6b4",
      storefront: false,
      bays: 7,
      label: "City Hall"
    });
    for (let S = 0; S < 5; S++) e.box(14, 0.18 * (S + 1), 0.45, h, -55, 0, -0.35 - S * 0.45);
    e.box(14.4, 0.25, 3, h, -55, 0.9, -2.6);
    for (let S = 0; S < 6; S++) e.cyl(0.32, 0.36, 6.6, h, -61.25 + S * 2.5, 0.9, -1.6, e.scene, 18);
    e.box(14.6, 0.7, 3.2, h, -55, 7.5, -2.6);
    let B = new THREE5.Mesh(new THREE5.ExtrudeGeometry(new THREE5.Shape([new THREE5.Vector2(-7.3, 0), new THREE5.Vector2(7.3, 0), new THREE5.Vector2(0, 1.8)]), { depth: 3, bevelEnabled: false }), h);
    B.position.set(-55, 8.2, -4.1), B.castShadow = true, e.scene.add(B);
    let C = new THREE5.Mesh(new THREE5.PlaneGeometry(6.5, 0.5), new THREE5.MeshStandardMaterial({
      map: signTexture("CITY HALL", "#cfc6b4", "#4a4237", { w: 1024, h: 96 }),
      roughness: 0.8
    }));
    C.position.set(-55, 7.86, -0.99), e.scene.add(C), e.collider(-62, -2.6, -48, -0.1), e.cyl(0.05, 0.07, 9, mat("#c9cdd2", 0.3, 0.8), -46.5, 0, 0);
    let x = new THREE5.Mesh(new THREE5.PlaneGeometry(1.6, 1), new THREE5.MeshStandardMaterial({ map: stripeTexture("#2c4a7a", "#f2efe6", 6), side: THREE5.DoubleSide, roughness: 0.9 }));
    x.position.set(-45.7, 8.4, 0), e.scene.add(x), e.flags.push(x), e.collider(-46.6, -0.1, -46.4, 0.1);
    for (let S of [-63, -47]) e.box(1.2, 0.6, 1.2, h, S, 0, 0.2), e.collider(S - 0.6, -0.4, S + 0.6, 0.8);
    e.places.push({ id: "cityhall", name: "City Hall", x: -55, z: 1.5, h: Math.PI });
  }
  Re(e, {
    x: -32.5,
    z: -0.3,
    facing: "S",
    width: 19,
    depth: 14,
    floors: o(4) + 1,
    wall: "brick",
    color: "#8f4a38",
    trim: "#e2d8c6",
    storefront: false,
    fireEscape: true,
    stoop: true,
    label: "Apts",
    waterTower: t !== "low"
  }), e.box(19, 0.02, 1.3, j.slab(), -32.5, 0, 0.35, e.scene, false), e.places.push({ id: "apartments", name: "Okafor Apartments", x: -32.5, z: 2.6, h: Math.PI });
  {
    let h = Re(e, {
      x: -15,
      z: 1,
      facing: "S",
      width: 12,
      depth: 15,
      floors: o(2),
      wall: "stone",
      color: "#d3cab8",
      trim: "#c4b9a5",
      storefront: {
        sign: signTexture("CIVIC SAVINGS", "#22324a", "#e9dcb8", { sub: "Loans \xB7 Deposits" }),
        door: 0,
        dark: true
      },
      label: "Bank"
    }), w = j.stone("#d3cab8");
    for (let B of [-19.5, -17.2, -12.8, -10.5]) e.cyl(0.26, 0.3, 3.5, w, B, 0, 1.45, e.scene, 16);
    e.box(11.6, 0.3, 1.4, w, -15, 3.5, 1.4), e.collider(-20, 1, -16.4, 1.8), e.collider(-13.6, 1, -10, 1.8), e.anchors.bank = { x: -15, z: 2.3, r: 1.5 }, e.places.push({ id: "bank", name: "Civic Savings", x: -15, z: 2.9, h: Math.PI });
  }
  for (let [h, w] of [[-44, -42], [-23, -21], [21, 23]]) e.box(w - h, 2.6, 0.25, j.brick("#7a4c3c"), (h + w) / 2, 0, 0.6), e.collider(h, -14.5, w, 0.75), e.box(1.5, 1.1, 0.9, mat("#3f6b4f", 0.6, 0.3), (h + w) / 2, 0, -0.2);
  Re(e, {
    x: 15,
    z: 1,
    facing: "S",
    width: 12,
    depth: 15,
    floors: o(2),
    wall: "brick",
    color: "#55595c",
    trim: "#1f2428",
    storefront: {
      sign: signTexture("IRON & OAK GYM", "#1f2428", "#f2b632", { sub: "Open 5am \u2013 11pm" }),
      door: 2
    },
    label: "Gym"
  }), e.places.push({ id: "gym", name: "Iron & Oak Gym", x: 15, z: 2.9, h: Math.PI }), Re(e, {
    x: 27,
    z: 1,
    facing: "S",
    width: 8,
    depth: 15,
    floors: o(3),
    wall: "plaster",
    color: "#e5d6bf",
    trim: "#5b3d4a",
    storefront: {
      sign: signTexture("BLOOM CAF\xC9", "#5b3d4a", "#f6e7cf", { sub: "Espresso \xB7 Pastry" }),
      awning: "#5b3d4a",
      door: -2.5
    },
    label: "Caf\xE9",
    cornice: true
  });
  for (let h of [24.6, 28.6]) {
    e.cyl(0.35, 0.35, 0.04, mat("#f1efe8", 0.4), h, 0.72, 3.25, e.scene, 16), e.cyl(0.04, 0.06, 0.72, j.iron(), h, 0, 3.25, e.scene, 8), e.cyl(0.03, 0.03, 2.2, j.iron(), h, 0.72, 3.25, e.scene, 6);
    let w = new THREE5.Mesh(new THREE5.ConeGeometry(1.2, 0.5, 12, 1, true), new THREE5.MeshStandardMaterial({ map: stripeTexture("#5b3d4a", "#f3efe6", 12), side: THREE5.DoubleSide, roughness: 0.9 }));
    w.position.set(h, 2.8, 3.25), w.castShadow = true, e.scene.add(w), e.collider(h - 0.4, 2.85, h + 0.4, 3.65);
  }
  e.places.push({ id: "cafe", name: "Bloom Caf\xE9", x: 26.5, z: 2.4, h: Math.PI });
  {
    let h = j.plaster("#9aa3a6"), w = local(e, 55.5, 1, "S");
    e.box(21, 7.5, 21, h, 0, 0, -10.5, w);
    for (let C = -10; C <= 10; C += 0.5) e.box(0.06, 7.5, 0.06, mat("#8a9396", 0.5, 0.4), C, 0, 0, w, false);
    for (let C of [-6, 0, 6]) {
      e.box(4.2, 4.4, 0.08, mat("#c9ccc8", 0.5, 0.4), C, 1.2, 0.05, w, false);
      for (let x = 1.4; x < 5.5; x += 0.3) e.box(4.1, 0.03, 0.1, mat("#a9adaa", 0.5, 0.4), C, x, 0.08, w, false);
    }
    e.box(21, 1.2, 1.4, j.stone("#b0aa9e"), 0, 0, 0.7, w);
    let B = new THREE5.Mesh(new THREE5.PlaneGeometry(10, 1), new THREE5.MeshStandardMaterial({
      map: signTexture("METRO FOOD SUPPLY", "#c23b22", "#ffffff", { sub: "Wholesale \xB7 Est. 1974" }),
      roughness: 0.6
    }));
    B.position.set(0, 6.4, 0.1), w.add(B), e.collider(45, -20, 66, 2.4), e.occluders.push({ x0: 45, z0: -20, x1: 66, z1: 1, h: 7.6 }), e.mapRects.push({ x0: 45, z0: -20, x1: 66, z1: 1, kind: "building", label: "Depot" });
    for (let C = 0; C < 3; C++) e.box(1.1, 0.14, 1.1, mat("#9a7a52", 0.9), 50 + C * 1.3, 1.2, 1.3);
    e.places.push({ id: "depot", name: "Metro Food Supply", x: 54, z: 3.2, h: Math.PI });
  }
  let c = ["#8f4a38", "#6f3f33", "#a8653f", "#7b5a44", "#93533f", "#5f4a3f"];
  for (let h = 0; h < 5; h++) Re(e, {
    x: 29.5,
    z: -17 - h * 6,
    facing: "E",
    width: 6,
    depth: 9,
    floors: 3,
    groundH: 3.4,
    wall: "brick",
    color: c[h % c.length],
    trim: "#e2d8c6",
    storefront: false,
    stoop: true,
    bays: 2,
    cornice: true
  }), e.box(0.06, 0.8, 5, j.iron(), 31, 0, -17 - h * 6 - 0.2, e.scene, false);
  e.collider(29.4, -44.5, 31.05, -14);
  for (let h = 0; h < 4; h++) Re(e, {
    x: 46.5,
    z: -23 - h * 6,
    facing: "W",
    width: 6,
    depth: 9,
    floors: 3,
    groundH: 3.4,
    wall: "brick",
    color: c[(h + 3) % c.length],
    trim: "#e9e3d6",
    storefront: false,
    stoop: true,
    bays: 2
  });
  e.collider(44.95, -44.5, 46.6, -20), e.places.push({ id: "homes", name: "Oak Ave homes", x: 32.6, z: -28, h: 0 }), e.box(14, 0.06, 4, j.grass(), 38, -0.06, -46.5, e.scene);
  for (let h of [32, 44]) Ot(e, h, -45.5, 1.1, false);
  e.box(14, 1, 0.8, e.hedgeMat, 38, 0, -48.2);
  {
    let h = mat("#8b7356", 1);
    e.box(40, 0.05, 22, h, -46, -0.03, 26.5, e.scene, false);
    let w = j.iron(), B = new THREE5.MeshStandardMaterial({
      color: "#9aa0a5",
      roughness: 0.6,
      metalness: 0.4,
      transparent: true,
      opacity: 0.35,
      side: THREE5.DoubleSide,
      depthWrite: false
    }), C = (b, k, z, L) => {
      let ee = Math.hypot(z - b, L - k), U = new THREE5.Mesh(new THREE5.PlaneGeometry(ee, 2.2), B);
      U.position.set((b + z) / 2, 1.1, (k + L) / 2), U.rotation.y = -Math.atan2(L - k, z - b), e.scene.add(U);
      for (let Y = 0; Y <= ee; Y += 2.5) e.cyl(0.04, 0.04, 2.3, w, b + (z - b) * Y / ee, 0, k + (L - k) * Y / ee, e.scene, 6);
      e.collider(Math.min(b, z) - 0.08, Math.min(k, L) - 0.08, Math.max(b, z) + 0.08, Math.max(k, L) + 0.08);
    };
    C(-66, 15.5, -45.5, 15.5), C(-40.5, 15.5, -26, 15.5), C(-66, 15.5, -66, 37.5), C(-26, 15.5, -26, 37.5), C(-66, 37.5, -26, 37.5);
    let x = new THREE5.Mesh(new THREE5.PlaneGeometry(4, 1.6), new THREE5.MeshStandardMaterial({
      map: signTexture("DEE BUILDS", "#f2b632", "#1d1f21", { sub: "Hard hats beyond this point", w: 1024, h: 400 }),
      roughness: 0.8
    }));
    x.position.set(-50, 1.3, 15.42), x.rotation.y = Math.PI, e.scene.add(x), e.box(18, 0.4, 12, mat("#a9a7a2", 0.9), -50, 0, 28.5), e.collider(-59, 22.5, -41, 34.5);
    let S = mat("#8a4b2a", 0.6, 0.5);
    for (let b = 0; b < 3; b++) {
      let k = 0.4 + b * 3.6;
      for (let z = 0; z <= 4; z++) for (let L = 0; L <= 2; L++) e.box(0.25, 3.6, 0.25, S, -58.5 + z * 4.25, k, 23 + L * 5.5);
      for (let z = 0; z <= 2; z++) e.box(17.2, 0.3, 0.2, S, -50, k + 3.45, 23 + z * 5.5);
      for (let z = 0; z <= 4; z++) e.box(0.2, 0.3, 11.2, S, -58.5 + z * 4.25, k + 3.45, 28.5);
      b < 2 && e.box(17.2, 0.15, 11.2, mat("#b5b2ab", 0.9), -50, k + 3.6, 28.5, e.scene);
    }
    let X = mat("#c9ccd0", 0.4, 0.7);
    for (let b = 0; b < 6; b++) e.box(0.06, 9, 0.06, X, -58.5 + b * 3.4, 0.4, 21.6, e.scene, false);
    for (let b = 2; b < 10; b += 2.2) e.box(17.2, 0.05, 0.06, X, -50, b, 21.6, e.scene, false), e.box(17.2, 0.06, 0.9, mat("#8a6a42", 0.9), -50, b - 0.1, 21.15, e.scene, false);
    let R = mat("#f2b632", 0.5, 0.3);
    e.box(1.2, 26, 1.2, R, -33, 0, 32), e.box(24, 0.9, 0.9, R, -42, 26, 32), e.box(6, 0.9, 0.9, R, -27, 26, 32), e.box(2.4, 2, 1.6, mat("#7b7f83", 0.6), -25.5, 24, 32), e.box(1.6, 1.4, 1.4, mat("#2b2e31", 0.5), -33, 26.9, 32), e.cyl(0.02, 0.02, 14, mat("#222", 0.4), -50, 12, 32, e.scene, 4), e.collider(-33.8, 31.2, -32.2, 32.8);
    for (let b = 0; b < 4; b++) e.box(1.2, 0.8, 1.2, mat("#a5523e", 0.9), -38 + b * 1.5, 0, 19.5);
    e.collider(-38.8, 18.8, -32.8, 20.2);
    for (let b = 0; b < 5; b++) {
      let k = e.cyl(0.2, 0.2, 5, mat("#5b6066", 0.4, 0.6), -34, 0.2 + b * 0.4 % 0.8, 24 + b % 3 * 0.42, e.scene, 12);
      k.rotation.x = Math.PI / 2;
    }
    e.collider(-34.3, 21.5, -33.7, 26.5), e.box(1.3, 2.3, 1.3, mat("#2f6fb3", 0.5), -29, 0, 35.5), e.collider(-29.7, 34.8, -28.3, 36.2), e.box(7, 2.6, 2.6, mat("#e7e3d9", 0.6), -61, 0, 19), e.collider(-64.5, 17.7, -57.5, 20.3);
    for (let [b, k] of [[-46, 15.9], [-40, 15.9]]) {
      let z = new THREE5.Mesh(new THREE5.ConeGeometry(0.2, 0.6, 12), mat("#ff6a1f", 0.6));
      z.position.set(b, 0.3, k), z.castShadow = true, e.scene.add(z);
    }
    e.mapRects.push({ x0: -66, z0: 15.5, x1: -26, z1: 37.5, kind: "site", label: "Construction" }), e.places.push({ id: "site", name: "Construction site", x: -43, z: 17.5, h: 0 });
  }
  Re(e, {
    x: -15,
    z: 15,
    facing: "N",
    width: 12,
    depth: 13,
    floors: o(2),
    wall: "plaster",
    color: "#9fc4cf",
    trim: "#2f6f7a",
    storefront: {
      sign: signTexture("SUDS LAUNDRY", "#f2efe8", "#2f6f7a", { sub: "Wash \xB7 Dry \xB7 Fold" }),
      door: 3
    },
    label: "Laundry"
  }), e.box(3, 2.6, 0.2, j.brick("#7a4c3c"), -22.5, 0, 15.1), e.collider(-26.1, 15, -21, 28.1), e.box(2, 2.6, 0.2, j.brick("#7a4c3c"), -8, 0, 15.1), e.collider(-9, 15, -7, 28.1), e.box(2, 2.6, 0.2, j.brick("#7a4c3c"), 8, 0, 15.1), e.collider(7, 15, 9, 28.1);
  let v = Re(e, {
    x: 0,
    z: 15,
    facing: "N",
    width: 14,
    depth: 13,
    floors: o(2),
    wall: "brick",
    color: "#a35d48",
    trim: "#2c2a28",
    storefront: false,
    label: "Rival"
  });
  e.places.push({ id: "rival", name: "Across the street", x: 0, z: 13.2, h: 0 });
  {
    let h = j.grass(), w = new THREE5.Mesh(uvBox(17, 0.06, 12.5, rt.grass), h);
    w.position.set(17.5, -0.02, 21.4), w.receiveShadow = true, e.scene.add(w), e.mapRects.push({ x0: 9, z0: 15, x1: 26, z1: 28, kind: "park", label: "Market Sq" });
    let B = j.stone("#d8cdb5"), C = new THREE5.Mesh(uvBox(3, 0.08, 12.5, rt.stone), B);
    C.position.set(17.5, -0.01, 21.4), C.receiveShadow = true, e.scene.add(C);
    let x = new THREE5.Mesh(uvBox(17, 0.08, 2.4, rt.stone), B);
    x.position.set(17.5, -0.01, 22), x.receiveShadow = true, e.scene.add(x);
    let S = j.stone("#bdb5a6");
    e.cyl(2, 2.1, 0.55, S, 17.5, 0, 22, e.scene, 32), e.collider(15.6, 20.1, 19.4, 23.9);
    let X = new THREE5.Mesh(new THREE5.CylinderGeometry(1.8, 1.8, 0.05, 32), new THREE5.MeshStandardMaterial({ color: "#3f7f9e", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.88 }));
    X.position.set(17.5, 0.5, 22), X.userData.keep = true, e.scene.add(X), e.cyl(0.25, 0.35, 1.3, S, 17.5, 0.5, 22, e.scene, 16), e.cyl(0.7, 0.5, 0.15, S, 17.5, 1.8, 22, e.scene, 20), bench(e, 13.2, 19, Math.PI / 2);
    let R = bench(e, 13.2, 25, Math.PI / 2);
    // The bench you rest on is the one nobody else sits on. Miss June takes the
    // 13.2 bench, and her chat would shadow the rest prompt every time.
    let Rb = bench(e, 21.8, 25.6, -Math.PI / 2);
    e.anchors.june = { x: 13.95, z: 19, r: 1.4 }, e.anchors.bench = { x: 21.05, z: 25.6, r: 1.4, mesh: Rb }, e.seats.push({
      x: 13.4,
      z: 25,
      h: Math.PI / 2,
      y: 0.47,
      sit: true,
      taken: true,
      approach: { x: 14.2, z: 25 }
    });
    let b = (z, L, ee, U) => {
      let Y = new THREE5.Group();
      Y.position.set(z, 0, L), e.scene.add(Y);
      let q = mat("#9a7448", 0.8);
      e.box(2.4, 0.9, 1, q, 0, 0, 0, Y);
      for (let [W, se] of [[-1.15, -0.45], [1.15, -0.45], [-1.15, 0.45], [1.15, 0.45]]) e.box(0.08, 2.4, 0.08, q, W, 0, se, Y, false);
      let te = new THREE5.Mesh(new THREE5.PlaneGeometry(2.7, 1.5), new THREE5.MeshStandardMaterial({ map: stripeTexture(ee, "#f6f1e6", 8), side: THREE5.DoubleSide, roughness: 0.9 }));
      return te.position.set(0, 2.45, 0), te.rotation.x = -Math.PI / 2 + 0.25, te.castShadow = true, Y.add(te), U.forEach((W, se) => {
        let De = new THREE5.Mesh(new THREE5.SphereGeometry(0.1, 10, 8), mat(W, 0.55));
        De.position.set(-0.9 + se % 9 * 0.22, 0.98, -0.2 + Math.floor(se / 9) * 0.22), Y.add(De);
      }), e.box(0.5, 0.3, 0.4, mat("#a5794c", 0.9), 0.8, 0.9, 0.2, Y), e.collider(z - 1.25, L - 0.55, z + 1.25, L + 0.55), Y;
    }, k = b(23, 18, "#3f7a5a", Array.from({ length: 18 }, (z, L) => ["#d94a3a", "#f0c23c", "#ff8a3d", "#6fae4a"][L % 4]));
    b(23, 21.4, "#b23a2e", Array.from({ length: 18 }, (z, L) => ["#e8d9b0", "#c99a63", "#8a5a3a"][L % 3])), e.anchors.market = { x: 21.2, z: 19.7, r: 2, mesh: k }, e.clickables.push(k), e.box(17, 1.1, 0.8, e.hedgeMat, 17.5, 0, 27.6), e.collider(9, 27.2, 26, 28);
    for (let [z, L] of [[10.5, 16.5], [10.5, 26], [25, 16.2], [25, 26.5], [14.5, 16.2], [20.5, 26.5]]) Ot(e, z, L, 1.1, false);
    e.places.push({ id: "market", name: "Market Square", x: 21.2, z: 18.4, h: 0 });
  }
  {
    // The pavement around the court tops out at y = 0. The old court slab did too, so the two surfaces fought each
    // other and flickered black and grey. Now the slab sits 3 cm higher (and wins ties), and the court is painted on top.
    let slabMat = j.asphalt().clone();
    slabMat.polygonOffset = true, slabMat.polygonOffsetFactor = -1, slabMat.polygonOffsetUnits = -1;
    let h = new THREE5.Mesh(uvBox(15, 0.06, 13, rt.asphalt), slabMat);
    h.position.set(19, 0, 38), h.receiveShadow = true, e.scene.add(h);
    let paint = new THREE5.Mesh(new THREE5.PlaneGeometry(14, 12.8), new THREE5.MeshStandardMaterial({ map: courtTexture(), roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    paint.rotation.x = -Math.PI / 2, paint.position.set(19, 0.04, 38), paint.receiveShadow = true, e.scene.add(paint);
    for (let C of [32.2, 43.8]) {
      e.cyl(0.08, 0.08, 3.2, j.iron(), 19, 0, C + (C < 38 ? -0.9 : 0.9), e.scene, 8), e.box(1.2, 0.8, 0.05, mat("#f4f4f2", 0.4), 19, 2.9, C, e.scene, false);
      let x = new THREE5.Mesh(new THREE5.TorusGeometry(0.23, 0.02, 6, 16), mat("#e05a1f", 0.5, 0.4));
      x.rotation.x = Math.PI / 2, x.position.set(19, 3.05, C + (C < 38 ? 0.3 : -0.3)), e.scene.add(x);
    }
    e.mapRects.push({ x0: 11.5, z0: 31.5, x1: 26.5, z1: 44.5, kind: "lot", label: "Court" });
    let B = j.iron();
    for (let [C, x, S, X] of [[9, 28, 9, 50], [9, 50, 31, 50]]) {
      let R = Math.hypot(S - C, X - x);
      for (let b = 0; b <= R; b += 0.25) e.box(0.03, 1.4, 0.03, B, C + (S - C) * b / R, 0, x + (X - x) * b / R, e.scene, false);
      e.box(Math.max(0.05, S - C), 0.05, Math.max(0.05, X - x), B, (C + S) / 2, 1.4, (x + X) / 2, e.scene, false), e.collider(Math.min(C, S) - 0.1, Math.min(x, X) - 0.1, Math.max(C, S) + 0.1, Math.max(x, X) + 0.1);
    }
    for (let [C, x] of [[11, 30], [28, 30], [28, 47], [11, 47]]) Ot(e, C, x, 1, false);
    bench(e, 28.5, 38, -Math.PI / 2), e.places.push({ id: "court", name: "The court", x: 29.4, z: 34, h: -Math.PI / 2 });
  }
  {
    Re(e, {
      x: 55.5,
      z: 15,
      facing: "N",
      width: 14,
      depth: 10,
      floors: 1,
      groundH: 4.2,
      wall: "plaster",
      color: "#d9e2e4",
      trim: "#b23a2e",
      storefront: {
        sign: signTexture("HARBOR DINER", "#b23a2e", "#fff6e8", { sub: "Open 24 hours" }),
        door: -3
      },
      label: "Diner",
      cornice: false
    });
    // Same fix as the court: the lot's asphalt used to share its top surface (y = 0) with the pavement under it and flickered.
    let lotMat = j.asphalt().clone();
    lotMat.polygonOffset = true, lotMat.polygonOffsetFactor = -1, lotMat.polygonOffsetUnits = -1;
    let h = new THREE5.Mesh(uvBox(21, 0.06, 16, rt.asphalt), lotMat);
    h.position.set(55.5, 0, 33), h.receiveShadow = true, e.scene.add(h);
    let stripe = mat("#eeeae0", 0.6);
    for (let row of [29, 37.5]) {
      for (let w = 0; w < 7; w++) e.box(0.1, 0.01, 4.5, stripe, 46.5 + w * 3, 0.035, row, e.scene, false);
      e.box(18.1, 0.01, 0.1, stripe, 55.5, 0.035, row + (row < 33 ? -2.25 : 2.25), e.scene, false);
    }
    for (let w = 0; w < 6; w += 2) parkedCar(e, 48 + w * 3, 29, Math.PI / 2, ["sedan", "suv", "hatch"][w % 3], CAR_COLORS[(w + 2) % CAR_COLORS.length]);
    e.mapRects.push({ x0: 45, z0: 25, x1: 66, z1: 41, kind: "lot", label: "Lot" }), e.collider(45, 41, 66, 42), e.collider(66, 15, 67, 42), e.box(21, 1, 0.6, e.hedgeMat, 55.5, 0, 41.3), e.places.push({ id: "diner", name: "Harbor Diner", x: 52, z: 13.6, h: 0 });
  }
  for (let h = 0; h < 3; h++) Re(e, {
    x: 46.5,
    z: 46 + h * 6,
    facing: "W",
    width: 6,
    depth: 9,
    floors: 3,
    groundH: 3.4,
    wall: "brick",
    color: c[(h + 4) % c.length],
    trim: "#e9e3d6",
    storefront: false,
    stoop: true,
    bays: 2
  });
  let m = [[-80, 1, 22, "S", 4], [80, 1, 22, "S", 5], [-80, 15, 22, "N", 3], [80, 15, 22, "N", 4]];
  for (let [h, w, B, C, x] of m) Re(e, {
    x: h,
    z: w,
    facing: C,
    width: B,
    depth: 14,
    floors: o(x),
    wall: "brick",
    color: ["#9a5b4a", "#7b6a5c", "#a8653f", "#6d5a4a"][Math.abs(h + w) % 4],
    storefront: { door: 0 }
  });
  if (t === "high") for (let h = 0; h < 8; h++) {
    let w = -90 + h * 26;
    Re(e, {
      x: w,
      z: -24,
      facing: "S",
      width: 18,
      depth: 14,
      floors: 9 + h * 5 % 7,
      wall: h % 2 ? "stone" : "brick",
      color: ["#8a8f94", "#a89a86", "#6e7680"][h % 3],
      storefront: false,
      cornice: h % 2 === 0,
      waterTower: h % 3 === 0
    });
  }
  for (let h of [-60, -40, -20, 9.8, 20, 52]) streetLamp(e, h, 3.75, [0, 1], h === 9.8);
  for (let h of [-50, -30, -2, 20, 50]) streetLamp(e, h, 12.25, [0, -1], false);
  for (let h of [-40, -24]) streetLamp(e, 33.75, h, [1, 0]), streetLamp(e, 42.25, h + 8, [-1, 0]);
  for (let h of [26, 44]) streetLamp(e, 42.25, h, [-1, 0]);
  for (let h of [-44, -26, -11.5, 11.5, 22, 50, 62]) Ot(e, h, 3.5, 0.95);
  for (let h of [-18, -4.5, 4.5, 50]) Ot(e, h, 12.5, 0.95);
  for (let h of [-36, -30, -24]) Ot(e, 33.4, h, 0.9);
  for (let h of [26, 34]) Ot(e, 33.4, h, 0.9);
  hydrant(e, -24.5, 3.5), hydrant(e, 8, 3.5), hydrant(e, 44.6, 14.6), hydrant(e, 33.4, -10), trashCan(e, -8.2, 3.4), trashCan(e, 21.6, 3.4), trashCan(e, -24.5, 14.6), trashCan(e, 30.5, 14.6), signPost(e, 33.6, 3.6, "MAIN ST", "OAK AVE"), e.box(0.5, 1.05, 0.45, mat("#21407a", 0.5, 0.2), -6.2, 0, 3.45), e.collider(-6.45, 3.22, -5.95, 3.68), e.box(0.45, 1, 0.4, mat("#c8312e", 0.5), -5.5, 0, 3.5), e.collider(-5.73, 3.3, -5.27, 3.7);
  {
    let h = mat("#2b2e31", 0.4, 0.5);
    e.box(3.2, 0.1, 1.3, h, -16, 2.5, 13.9);
    let w = new THREE5.Mesh(new THREE5.BoxGeometry(3.2, 2, 0.04), e.glass);
    w.position.set(-16, 1.4, 14.5), e.scene.add(w);
    for (let B of [-17.55, -14.45]) e.box(0.06, 2.5, 0.06, h, B, 0, 14.5, e.scene, false);
    e.box(2.4, 0.06, 0.4, mat("#8a5a3a", 0.8), -16, 0.46, 14.2), e.collider(-17.6, 14, -14.4, 14.6);
  }
  {
    let h = e.cyl(0.55, 0.55, 2.6, new THREE5.MeshStandardMaterial({
      map: signTexture("ADVERTISE HERE", "#efe6c8", "#b23a2e", { w: 512, h: 512, sub: "Local \xB7 Citywide" }),
      roughness: 0.8
    }), -11.5, 0, 14.5, e.scene, 24);
    e.cyl(0.62, 0.62, 0.25, mat("#2f4a3f", 0.6), -11.5, 2.6, 14.5), e.collider(-12.1, 13.95, -10.9, 15.1), e.anchors.ads = { x: -11.5, z: 13.2, r: 1.3, mesh: h }, e.clickables.push(h);
    let vm = vendingMachine(e, 5.8, 1.45, 0);
    e.anchors.vending = { x: 5.8, z: 2.55, r: 1.5, mesh: vm };
  }
  trafficPole(e, 33.4, 12.6, 0, -1, 7.5, [{ axis: "main", rot: -Math.PI / 2 }]), trafficPole(e, 42.6, 3.4, 0, 1, 7.5, [{ axis: "main", rot: Math.PI / 2 }]), trafficPole(e, 33.4, 3.4, 1, 0, 7.5, [{ axis: "oak", rot: Math.PI }]), trafficPole(e, 42.6, 12.6, -1, 0, 7.5, [{ axis: "oak", rot: 0 }]);
  let P = ["sedan", "hatch", "suv"];
  [[-32, 0], [-26, 1], [-14, 2], [22, 0], [28, 1], [38, 2]].forEach(([h, w], B) => parkedCar(e, 34.95, h, (B % 2, Math.PI / 2), P[w], CAR_COLORS[B * 3 % CAR_COLORS.length])), [[-38, 1], [-30, 0], [26, 2], [44, 0]].forEach(([h, w], B) => parkedCar(e, 41.05, h, -Math.PI / 2, P[w], CAR_COLORS[(B * 5 + 1) % CAR_COLORS.length])), parkedCar(e, 41, -11, -Math.PI / 2, "truck", "#c23b22");
}
var SHOP = { x0: -7, x1: 7, z0: -13, z1: 1 }, BOUNDS = { x0: -66, x1: 66, z0: -45, z1: 51 };
function groundY(x, z) {
  return z > 4.15 && z < 11.85 || x > 34.15 && x < 41.85 ? -0.12 : 0;
}
function insideShop(x, z) {
  return x > SHOP.x0 && x < SHOP.x1 && z > SHOP.z0 && z < SHOP.z1 - 0.15;
}
var FACADE = {
  restaurant: { wall: "#8c4a3b", trim: "#2d2a26", paint: "#efe3d3", wainscot: "#5a3b2b", brick: true },
  coffee: { wall: "#2f4a3f", trim: "#c9b48a", paint: "#ebe4d8", wainscot: "#2f4a3f", brick: false },
  bakery: { wall: "#e8d6b8", trim: "#8a5a3a", paint: "#f7eddd", wainscot: "#d9b89a", brick: false },
  convenience: { wall: "#e3e6e8", trim: "#2c5d9c", paint: "#f4f5f3", wainscot: "#c8ced4", brick: false },
  barber: { wall: "#27334a", trim: "#c8a24a", paint: "#ece7df", wainscot: "#27334a", brick: false }
}, HOMES = {
  accountant: { x: 4.4, z: -9.45, h: Math.PI, sit: true, sitY: 0.47 },
  manager: { x: -5.3, z: -8.2, h: 0.4 },
  neighbor: { x: 16.4, z: 3.3, h: -2.6 },
  regular: { x: 13.45, z: 19, h: Math.PI / 2, sit: true, sitY: 0.47 },
  banker: { x: -12.7, z: 3.3, h: 2.6 },
  supplier: { x: 53.5, z: 3.3, h: Math.PI },
  contractor: { x: -43, z: 18.6, h: 0 },
  inspector: { x: -52.5, z: 0.6, h: 0.3 },
  landlord: { x: -31.2, z: 1.3, h: 0.2 },
  influencer: { x: 25.35, z: 3.25, h: -Math.PI / 2, sit: true, sitY: 0.47 },
  rival: { x: 52, z: 14.6, h: 0.3 }
}, cl = class {
  constructor(e) {
    this.scene = new THREE6.Scene(), this.colliders = [], this.walls = [], this.roofParts = [], this.ceiling = [], this.clickables = [], this.anchors = {}, this.spots = { street: [], inside: [], back: [], office: [] }, this.seats = [], this.queue = [], this.staffSpots = [], this.backStaffSpots = [], this.mapRects = [], this.occluders = [], this.places = [], this.signals = [], this.signMats = [], this.flags = [], this.crowns = [], this.door = { out: { x: 0, z: 2.2 }, in: { x: 0, z: -0.4 } }, this.envMaps = [], this.interiorLights = [], this.streetLights = [], this.bulbMat = new THREE6.MeshStandardMaterial({ color: "#fff2d0", emissive: "#ffcc80", emissiveIntensity: 0 }), this.windowLit = new THREE6.MeshStandardMaterial({
      color: "#58697a",
      roughness: 0.12,
      metalness: 0.2,
      emissive: "#ffc77a",
      emissiveIntensity: 0
    }), this.windowDark = new THREE6.MeshStandardMaterial({ color: "#4a5a69", roughness: 0.1, metalness: 0.3 }), this.shopGlassOut = new THREE6.MeshStandardMaterial({
      color: "#5c6f7e",
      roughness: 0.08,
      metalness: 0.2,
      emissive: "#ffd9a0",
      emissiveIntensity: 0
    }), this.glass = new THREE6.MeshStandardMaterial({
      color: "#b8d4e3",
      roughness: 0.04,
      metalness: 0.1,
      transparent: true,
      opacity: 0.2,
      depthWrite: false
    }), this.foliage = [], this.foliageGeo = [], this.hedgeMat = new THREE6.MeshStandardMaterial({ color: "#4d7a3f", roughness: 1 }), this.snow = null, this.renoProps = new THREE6.Group(), this.t = 0, this.cutaway = false, this.clock = 0, this.userSign = null, this.shopOccluder = { x0: -7, z0: -13, x1: 7, z1: 1, h: 3.7 }, this.firstPerson = false, this.HOMES = HOMES, this.sunEl = 1, this.sunAz = 0, this.envIntensity = 1, this.opts = e, this.floors = e.location === "low" ? 0 : e.location === "average" ? 1 : 3;
    let t = this.scene;
    t.fog = new THREE6.Fog("#dfe7ec", 70, 260), this.skyMat = skyMaterial(), this.sky = new THREE6.Mesh(new THREE6.SphereGeometry(500, 32, 16), this.skyMat), this.sky.frustumCulled = false, t.add(this.sky), this.hemi = new THREE6.HemisphereLight("#cfe3ff", "#8c7b62", 0.35), t.add(this.hemi), this.sun = new THREE6.DirectionalLight("#fff1dc", 2.8), this.sun.castShadow = true, this.sun.shadow.mapSize.set(2048, 2048);
    let o = this.sun.shadow.camera;
    o.left = -32, o.right = 32, o.top = 32, o.bottom = -32, o.near = 1, o.far = 160, this.sun.shadow.bias = -3e-4, this.sun.shadow.normalBias = 0.035, t.add(this.sun, this.sun.target);
    for (let a of ["#56813e", "#6a9248", "#4c7438"]) this.foliage.push(new THREE6.MeshStandardMaterial({ color: a, roughness: 0.9 }));
    for (let a = 0; a < 4; a++) {
      let s = new THREE6.IcosahedronGeometry(1, 3), r = s.attributes.position, n = new THREE6.Vector3();
      for (let i = 0; i < r.count; i++) {
        n.fromBufferAttribute(r, i);
        let l = 1 + 0.18 * Math.sin(n.x * 4.1 + a) * Math.sin(n.y * 3.7 + a * 2) * Math.sin(n.z * 4.3) + 0.08 * Math.sin(n.x * 11 + n.z * 9 + a);
        n.multiplyScalar(l), r.setXYZ(i, n.x, n.y * 0.85, n.z);
      }
      s.computeVertexNormals(), this.foliageGeo.push(s);
    }
    this.buildShop(), this.buildRivalFront(), hl(this), this.places.unshift({ id: "floor", name: "Your shop \xB7 floor", x: 0.3, z: -1.9, h: -2.3 }, { id: "back", name: "Your shop \xB7 back room", x: -2.6, z: -7.6, h: Math.PI }, { id: "office", name: "Your shop \xB7 office", x: 3.2, z: -7.6, h: Math.PI }, { id: "street", name: "Main Street", x: 0, z: 2.8, h: Math.PI }), this.collider(BOUNDS.x0 - 1, BOUNDS.z0 - 1, BOUNDS.x0, BOUNDS.z1 + 1), this.collider(BOUNDS.x1, BOUNDS.z0 - 1, BOUNDS.x1 + 1, BOUNDS.z1 + 1), this.collider(BOUNDS.x0, BOUNDS.z1, BOUNDS.x1, BOUNDS.z1 + 1), this.collider(BOUNDS.x0, BOUNDS.z0 - 1, BOUNDS.x1, BOUNDS.z0), this.nav = new Wi(BOUNDS.x0, BOUNDS.z0, BOUNDS.x1, BOUNDS.z1, 0.3);
    for (let a of this.colliders) this.nav.addBox(a, 0.3);
    this.nav.labelAreas(), t.add(this.renoProps);
    let A = /* @__PURE__ */ new Set([
      this.sky,
      this.renoProps,
      this.rivalInterior,
      this.rivalLease,
      this.rivalSign,
      this.menuBoard,
      ...this.roofParts,
      ...this.ceiling,
      ...this.clickables,
      ...this.flags,
      ...this.crowns.map((a) => a.g)
    ]);
    for (let a of this.walls) A.add(a.full), a.short && A.add(a.short);
    batch(t, A);
    for (let a of [...this.roofParts, ...this.ceiling]) a.isMesh || batch(a);
    for (let a of this.crowns) batch(a.g);
    this.setTime(0);
  }
  initEnv(e) {
    let t = new THREE6.PMREMGenerator(e), o = new THREE6.Scene(), A = skyMaterial(), a = new THREE6.Mesh(new THREE6.SphereGeometry(100, 32, 16), A);
    o.add(a);
    let s = new THREE6.Mesh(new THREE6.CircleGeometry(90, 24).rotateX(-Math.PI / 2), new THREE6.MeshBasicMaterial({ color: "#77715f" }));
    s.position.y = -2, o.add(s);
    for (let r of [0, 0.45, 0.8, 1]) {
      this.setTime(r);
      for (let i of ["top", "bottom", "sunColor", "sunDir", "cover"]) {
        let l = this.skyMat.uniforms[i].value;
        A.uniforms[i].value = l.clone ? l.clone() : l;
      }
      s.material.color.set(r > 0.9 ? "#3a3530" : "#6f6a5a");
      let n = t.fromScene(o, 0.02);
      this.envMaps.push({ t: r, tex: n.texture, rt: n });
    }
    t.dispose(), a.geometry.dispose(), A.dispose(), s.geometry.dispose(), s.material.dispose(), this.setTime(this.t);
  }
  dispose() {
    let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
    this.scene.traverse((A) => {
      let a = A;
      a.geometry && e.add(a.geometry);
      let s = Array.isArray(a.material) ? a.material : a.material ? [a.material] : [];
      for (let r of s) {
        t.add(r);
        for (let n of Object.values(r)) n && n.isTexture && o.add(n);
      }
    });
    for (let A of this.envMaps) A.rt.dispose();
    this.sun.shadow.dispose(), this.envMaps = [], this.scene.environment = null, e.forEach((A) => A.dispose()), t.forEach((A) => A.dispose()), o.forEach((A) => A.dispose()), this.scene.clear();
  }
  collider(e, t, o, A) {
    this.colliders.push({ x0: Math.min(e, o), z0: Math.min(t, A), x1: Math.max(e, o), z1: Math.max(t, A) });
  }
  box(e, t, o, A, a, s, r, n = this.scene, i = true) {
    let l = new THREE6.Mesh(new THREE6.BoxGeometry(e, t, o), typeof A == "string" ? mat(A) : A);
    return l.position.set(a, s + t / 2, r), l.castShadow = i, l.receiveShadow = true, n.add(l), l;
  }
  cyl(e, t, o, A, a, s, r, n = this.scene, i = 16) {
    let l = new THREE6.Mesh(new THREE6.CylinderGeometry(e, t, o, i), typeof A == "string" ? mat(A) : A);
    return l.position.set(a, s + o / 2, r), l.castShadow = true, l.receiveShadow = true, n.add(l), l;
  }
  solid(e, t, o, A, a, s, r = 0, n = this.scene) {
    return this.collider(a - e / 2, s - o / 2, a + e / 2, s + o / 2), this.box(e, t, o, A, a, r, s, n);
  }
  plane(e, t, o, A, a, s) {
    let r = new THREE6.Mesh(new THREE6.PlaneGeometry(e, t), o);
    return r.rotation.x = -Math.PI / 2, r.position.set(A, a, s), r.receiveShadow = true, this.scene.add(r), r;
  }
  wall(e, t, o, A, a, s, r, n = 0.2, i = 0) {
    let l = Math.abs(o - e) > Math.abs(A - t), u = Math.abs(l ? o - e : A - t), f = (e + o) / 2, g = (t + A) / 2, c = l ? u : n, v = l ? n : u, m = typeof s == "string" ? mat(s) : s, P = new THREE6.Mesh(i ? uvBox(c, a, v, i) : new THREE6.BoxGeometry(c, a, v), m);
    P.position.set(f, a / 2, g), P.castShadow = P.receiveShadow = true, this.scene.add(P);
    let h = this.box(c, 0.32, v, m, f, 0, g);
    return h.visible = false, this.collider(f - c / 2, g - v / 2, f + c / 2, g + v / 2), this.walls.push({ full: P, short: h, px: f, pz: g, nx: r[0], nz: r[1] }), P;
  }
  buildShop() {
    let e = this.opts, t = FACADE[e.business], o = 3.4, A = t.brick ? j.brick(t.wall) : j.plaster(t.wall), a = t.brick ? 1.75 : 2.2, s = new THREE6.MeshStandardMaterial({ color: t.paint, roughness: 0.9 }), r = mat(t.trim, 0.55), n = {
      restaurant: pbr(qs("#8a5a3a"), [5, 2.5], { rough: 0.55 }),
      coffee: pbr(qs("#6f4a32"), [5, 2.5], { rough: 0.6 }),
      bakery: pbr(mo("#f1e3cf", "#e0c6a3", 8), [3.5, 1.75], { rough: 0.45 }),
      convenience: pbr(mo("#eceeeb", "#dfe2de", 8), [3.5, 1.75], { rough: 0.35 }),
      barber: pbr(mo("#f2f2ef", "#262626", 8), [3.5, 1.75], { rough: 0.3 })
    }[e.business];
    this.plane(14, 7, n, 0, 5e-3, -2.5), this.plane(8.5, 7, pbr(mo("#c9ccc9", "#bec2bf", 8), [2.2, 1.8], { rough: 0.4 }), -2.75, 5e-3, -9.5), this.plane(5.5, 7, pbr(ll("#53626e"), [3, 3], { rough: 1 }), 4.25, 5e-3, -9.5), this.mapRects.push({ x0: -7, z0: -13, x1: 7, z1: 1, kind: "shop", label: "Your shop" }), this.shopOccluder = { x0: -7, z0: -13, x1: 7, z1: 1, h: 3.7 + this.floors * 3.1 };
    let i = (b, k) => {
      this.wall(b, -13, b, 1, o, A, [k, 0], 0.12, a);
      let z = this.box(0.08, o - 0.05, 14, s, b + k * 0.1, 0, -6);
      this.walls[this.walls.length - 1].full = groupOf(this.walls[this.walls.length - 1].full, z);
    };
    i(-7, 1), i(7, -1), this.wall(-7, -13, 7, -13, o, A, [0, 1], 0.12, a);
    let l = this.box(14, o - 0.05, 0.08, s, 0, 0, -12.9);
    this.walls[this.walls.length - 1].full = groupOf(this.walls[this.walls.length - 1].full, l);
    let u = mat(t.wainscot, 0.7);
    this.box(0.04, 0.9, 7, u, -6.84, 0, -2.5), this.box(0.04, 0.9, 7, u, 6.84, 0, -2.5);
    for (let [b, k, z, L] of [[-6.85, -9.5, 0.03, 7], [6.85, -9.5, 0.03, 7], [0, -12.85, 14, 0.03]]) this.box(z, 0.1, L, mat("#3a3330", 0.6), b, 0, k, this.scene, false);
    let f = new THREE6.Group();
    this.scene.add(f);
    let g = (b, k) => this.box(k - b, 0.55, 0.22, r, (b + k) / 2, 0, 0.9);
    g(-7, -1), g(1, 7), this.collider(-7, 0.79, -1, 1.01), this.collider(1, 0.79, 7, 1.01);
    for (let [b, k] of [[-7, -1], [1, 7]]) {
      let z = new THREE6.Mesh(new THREE6.BoxGeometry(k - b, 2.15, 0.04), this.glass);
      z.position.set((b + k) / 2, 0.55 + 1.075, 0.9), f.add(z);
      for (let L = b; L <= k + 0.01; L += (k - b) / 3) this.box(0.1, 2.2, 0.16, r, L, 0.55, 0.9, f);
      this.box(k - b, 0.08, 0.2, r, (b + k) / 2, 2.65, 0.9, f);
    }
    this.box(0.14, 2.75, 0.24, r, -1, 0, 0.9, f), this.box(0.14, 2.75, 0.24, r, 1, 0, 0.9, f);
    let c = new THREE6.Group();
    c.position.set(-0.93, 0, 0.82), c.rotation.y = -1.35, this.box(0.9, 2.3, 0.05, this.glass, 0.45, 0.05, 0, c), this.box(0.9, 0.12, 0.07, r, 0.45, 0.05, 0, c), this.box(0.9, 0.12, 0.07, r, 0.45, 2.25, 0, c), this.box(0.05, 0.3, 0.05, mat("#c9b48a", 0.3, 0.8), 0.8, 1.05, 0.05, c), f.add(c);
    let v = new THREE6.Mesh(uvBox(14.2, o - 2.73, 0.26, a), A);
    v.position.set(0, 2.73 + (o - 2.73) / 2, 0.92), v.castShadow = true, f.add(v);
    let m = signTexture(e.shopName, e.accent, "#fffaf0", { sub: e.tagline }), P = new THREE6.Mesh(new THREE6.PlaneGeometry(9, 0.62), new THREE6.MeshStandardMaterial({ map: m, roughness: 0.5, emissive: "#ffffff", emissiveMap: m, emissiveIntensity: 0 }));
    P.position.set(0, 3.06, 1.07), f.add(P), this.userSign = P.material;
    let h = new THREE6.MeshStandardMaterial({ map: stripeTexture(e.accent, "#f6f1e6", 10), roughness: 0.9, side: THREE6.DoubleSide });
    for (let b of [-4, 4]) {
      let k = new THREE6.Mesh(new THREE6.PlaneGeometry(5.6, 1.5), h);
      k.position.set(b, 2.42, 1.62), k.rotation.x = -Math.PI / 2 + 0.55, k.castShadow = true, f.add(k);
    }
    this.walls.push({ full: f, px: 0, pz: 0.9, nx: 0, nz: -1 });
    let w = 3.2;
    this.wall(-7, -6, -2.2, -6, w, s, [0, 1], 0.16), this.wall(-0.7, -6, 3.5, -6, w, s, [0, 1], 0.16), this.wall(5, -6, 7, -6, w, s, [0, 1], 0.16), this.wall(1.5, -13, 1.5, -6, w, s, [1, 0], 0.16);
    let B = new THREE6.Group();
    this.scene.add(B), this.box(1.5, w - 2.4, 0.16, s, -1.45, 2.4, -6, B), this.box(1.5, w - 2.4, 0.16, s, 4.25, 2.4, -6, B);
    let C = mat("#9aa3aa", 0.35, 0.6);
    this.box(0.7, 1.3, 0.04, C, -1.82, 0.5, -6.25, B).rotation.y = 0.9, this.box(0.7, 1.3, 0.04, C, -1.08, 0.5, -6.25, B).rotation.y = -0.9, this.walls.push({ full: B, px: 0, pz: -6, nx: 0, nz: 1 });
    let x = new THREE6.Group();
    this.scene.add(x);
    let S = new THREE6.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.95, side: THREE6.DoubleSide }), X = new THREE6.Mesh(new THREE6.PlaneGeometry(14, 14), S);
    X.rotation.x = Math.PI / 2, X.position.set(0, o - 0.02, -6), x.add(X);
    for (let [b, k] of [[-3.5, -2.5], [3.5, -2.5], [-3, -9.5], [4.2, -9.5], [0, -0.5]]) {
      let z = new THREE6.Mesh(new THREE6.CylinderGeometry(0.25, 0.25, 0.04, 16), this.bulbMat);
      z.position.set(b, o - 0.05, k), x.add(z);
    }
    if (e.business === "restaurant" || e.business === "coffee" || e.business === "bakery") for (let [b, k] of [[2.4, -4.3], [4.8, -4.3], [2.4, -1.8], [4.8, -1.8]]) {
      let z = new THREE6.Mesh(new THREE6.CylinderGeometry(8e-3, 8e-3, 1, 4), mat("#222", 0.5));
      z.position.set(b, o - 0.5, k), x.add(z);
      let L = new THREE6.Mesh(new THREE6.ConeGeometry(0.22, 0.25, 16, 1, true), new THREE6.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.5, metalness: 0.5, side: THREE6.DoubleSide }));
      L.position.set(b, o - 1.1, k), x.add(L);
      let ee = new THREE6.Mesh(new THREE6.SphereGeometry(0.06, 10, 8), this.bulbMat);
      ee.position.set(b, o - 1.18, k), x.add(ee);
    }
    this.ceiling.push(x);
    let R = new THREE6.Group();
    if (this.scene.add(R), this.box(14.4, 0.3, 14.4, mat("#5f5b56", 0.95), 0, o, -6, R), this.floors > 0) {
      let b = this.floors * 3.1, k = new THREE6.Mesh(uvBox(14.2, b, 14.2, a), A);
      k.position.set(0, o + 0.3 + b / 2, -6), k.castShadow = k.receiveShadow = true, R.add(k);
      let z = mat("#e9e3d6", 0.6);
      for (let L = 0; L < this.floors; L++) for (let ee = 0; ee < 4; ee++) {
        let U = -5.1 + ee * 3.4, Y = (ee + L) % 3 === 0, q = o + 0.95 + L * 3.1;
        this.box(1.3, 1.65, 0.04, Y ? this.windowLit : this.windowDark, U, q, 1.11, R, false), this.box(1.5, 0.08, 0.1, z, U, q + 1.65, 1.14, R, false), this.box(1.55, 0.07, 0.18, z, U, q - 0.07, 1.16, R, false), this.box(0.07, 1.65, 0.08, z, U - 0.68, q, 1.13, R, false), this.box(0.07, 1.65, 0.08, z, U + 0.68, q, 1.13, R, false);
      }
      this.box(14.6, 0.35, 14.6, mat("#e9e3d6", 0.6), 0, o + 0.3 + b, -6, R);
    } else {
      let b = new THREE6.Mesh(uvBox(14.4, 0.6, 0.25, a), A);
      b.position.set(0, o + 0.6, 1.08), R.add(b), this.box(2.2, 1, 1.6, mat("#a4a8ab", 0.45, 0.5), 3.5, o + 0.3, -9, R);
    }
    this.roofParts.push(R), this.buildFrontOfHouse(r), this.buildBackOfHouse(), this.buildOffice();
    for (let [b, k, z] of [[-1, -2.8, 1], [4.2, -9.5, 1]]) {
      let L = new THREE6.PointLight("#ffd8a8", 0, 12, 1.5);
      L.visible = !!z, L.position.set(b, 3, k), this.scene.add(L), this.interiorLights.push(L);
    }
    for (let b of [-8, 8]) this.box(2, 2.6, 0.3, j.brick("#7a4c3c"), b, 0, 0.6), this.collider(b - 1, -14.5, b + 1, 0.75), this.box(1.6, 1.1, 0.9, mat("#3f6b4f", 0.55, 0.3), b, 0, -0.3);
    this.anchors.door = { x: 0, z: 1.4, r: 1.2 }, this.spots.street.push({ x: -4.2, z: 3.25, h: 0 }, { x: 4.2, z: 3.25, h: 0 }, { x: -2.4, z: 3.35, h: 0 }, { x: 2.4, z: 3.35, h: 0 }), this.spots.inside.push({ x: 0.3, z: -1.6, h: Math.PI }, { x: -0.8, z: -4.8, h: 0.4 }, { x: 0.6, z: -3.4, h: -0.6 }, { x: -1.3, z: -0.5, h: 2.6 }), this.spots.back.push({ x: -0.8, z: -8, h: 2.4 }, { x: -5.3, z: -10, h: Math.PI }, { x: -0.7, z: -10.9, h: -2.2 }, { x: -4.6, z: -7.4, h: 2.8 }), this.spots.office.push({ x: 2.5, z: -8, h: 2.6 }, { x: 6.1, z: -7.5, h: -2.6 }, { x: 2.4, z: -11.2, h: 1.6 }, { x: 6.2, z: -12, h: -1.2 });
  }
  buildRivalFront() {
    let e = mat("#2c2a28", 0.6);
    this.box(13, 0.5, 0.2, e, 0, 0, 14.9);
    let t = new THREE6.Mesh(new THREE6.BoxGeometry(12.6, 2.2, 0.05), this.glass);
    t.position.set(0, 1.6, 14.92), this.scene.add(t);
    for (let a = -6.3; a <= 6.31; a += 2.1) this.box(0.09, 2.3, 0.1, e, a, 0.5, 14.92);
    this.box(13.4, 0.9, 0.14, e, 0, 2.75, 14.93), this.rivalInterior = new THREE6.Group(), this.scene.add(this.rivalInterior), this.box(13.4, 0.02, 3, mat("#d9cfbf", 0.8), 0, 0.01, 16.6, this.rivalInterior, false);
    let o = mat("#3a3a3a", 0.5);
    for (let a of [-4, 0, 4]) this.box(1.2, 0.9, 0.7, o, a, 0, 16.5, this.rivalInterior);
    this.rivalSign = new THREE6.Mesh(new THREE6.PlaneGeometry(9, 0.66), new THREE6.MeshStandardMaterial({ roughness: 0.6 })), this.rivalSign.position.set(0, 3.2, 14.84), this.rivalSign.rotation.y = Math.PI, this.scene.add(this.rivalSign), this.rivalLease = new THREE6.Group(), this.scene.add(this.rivalLease);
    let A = new THREE6.MeshStandardMaterial({ map: paperTexture("FOR LEASE", "Call 555-0142"), roughness: 0.9 });
    for (let a of [-3.5, 3.5]) {
      let s = new THREE6.Mesh(new THREE6.PlaneGeometry(1.2, 1.2), A);
      s.position.set(a, 1.6, 14.88), s.rotation.y = Math.PI, this.rivalLease.add(s);
    }
    this.rivalProps = new THREE6.Group(), this.scene.add(this.rivalProps);
    this.anchors.rival = { x: 0, z: 13.4, r: 2, mesh: t }, this.clickables.push(t), this.setRival(null);
  }
  buildFrontOfHouse(e) {
    let t = this.opts, o = t.business, A = mat(o === "convenience" ? "#e8e9ea" : o === "barber" ? "#2b2b2e" : "#6b4a33", 0.7), a = mat(o === "convenience" ? "#cfd3d6" : o === "barber" ? "#d8d2c6" : "#d8c7a6", 0.5);
    if (o === "bakery") {
      this.solid(4.2, 0.55, 0.8, A, -4.5, -4);
      let g = new THREE6.Mesh(new THREE6.BoxGeometry(4.1, 0.55, 0.75), this.glass);
      g.position.set(-4.5, 0.55 + 0.275, -4), this.scene.add(g), this.box(4.2, 0.05, 0.8, a, -4.5, 1.1, -4);
      let c = ["#d9a066", "#c47b3e", "#f0d7a8", "#8b4a2b", "#e8b86a", "#f3e2c4"];
      for (let v = 0; v < 14; v++) {
        let m = mat(c[v % c.length], 0.7), P = new THREE6.Mesh(new THREE6.SphereGeometry(0.09, 10, 8), m);
        P.scale.y = 0.6, P.position.set(-6.3 + v % 7 * 0.55, 0.62 + Math.floor(v / 7) * 0.25, -4 + v % 2 * 0.15), this.scene.add(P);
      }
    } else this.solid(4.2, 1, 0.8, A, -4.5, -4), this.box(4.36, 0.07, 0.92, a, -4.5, 1, -4);
    this.box(0.45, 0.22, 0.38, mat("#2c2f33", 0.4, 0.3), -2.95, 1.07, -4.05);
    let s = this.box(0.36, 0.26, 0.04, mat("#1b2836", 0.2, 0.2), -2.95, 1.3, -4.2);
    s.material = new THREE6.MeshStandardMaterial({ color: "#2a4a63", emissive: "#4f8fc0", emissiveIntensity: 0.5 }), this.anchors.register = { x: -2.7, z: -3.6, r: 1.25, mesh: s }, this.clickables.push(s);
    let r = mat("#7a5a40", 0.8);
    this.solid(4.2, 1.8, 0.4, r, -4.5, -5.7);
    let n = ["#c9463d", "#e0b04a", "#4a8bc9", "#59a36b", "#e7e2d6", "#8a5a3a", "#d77b4a"];
    for (let g = 0; g < 3; g++) for (let c = 0; c < 9; c++) this.box(0.3, 0.32, 0.25, n[(c * 3 + g) % n.length], -6.3 + c * 0.45, 0.25 + g * 0.55, -5.62, this.scene, false);
    if (this.menuBoard = new THREE6.Mesh(new THREE6.PlaneGeometry(3.6, 1.8), new THREE6.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 })), this.menuBoard.position.set(-4.5, 2.65, -5.88), this.scene.add(this.menuBoard), this.anchors.menu = { x: -4.6, z: -2.9, r: 1, mesh: this.menuBoard }, this.clickables.push(this.menuBoard), o === "coffee") {
      let g = this.box(0.7, 0.5, 0.45, mat("#b9bdc1", 0.25, 0.8), -5.6, 1.07, -4.05);
      this.box(0.2, 0.08, 0.2, "#1e1e1e", -5.6, 1.57, -4.05, this.scene, false);
    }
    this.staffSpots.push({ x: -5.6, z: -4.95, h: 0 }, { x: -4.2, z: -4.95, h: 0 }, { x: -3, z: -4.95, h: 0 });
    for (let g = 0; g < 4; g++) this.queue.push({ x: -2.95, z: -3 + g * 0.8 });
    let i = (g, c, v, m = 0.47, P = true) => {
      let h = g + Math.sin(v) * -0.7, w = c + Math.cos(v) * -0.7;
      this.seats.push({ x: g, z: c, h: v, y: m, sit: P, taken: false, approach: { x: h, z: w } });
    }, l = (g, c, v, m) => {
      let P = new THREE6.Group();
      P.position.set(g, 0, c), P.rotation.y = v, this.scene.add(P);
      let h = mat(m, 0.7);
      this.box(0.46, 0.06, 0.46, h, 0, 0.44, 0, P), this.box(0.46, 0.5, 0.06, h, 0, 0.48, -0.22, P);
      for (let [w, B] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) this.box(0.05, 0.44, 0.05, h, w, 0, B, P, false);
    };
    if (o === "restaurant" || o === "bakery" || o === "coffee") {
      let g = o === "restaurant" ? [[2.4, -4.3], [5.3, -4.3], [2.4, -1.6], [5.3, -1.6]] : o === "bakery" ? [[2.6, -4.2], [5.2, -4.2], [3.9, -1.5]] : [[2.2, -4.4], [4.6, -4.4], [2.2, -2], [4.6, -2]], c = mat(o === "restaurant" ? "#f4efe6" : "#e9e3d8", 0.9);
      for (let [v, m] of g) {
        o === "restaurant" ? (this.solid(1, 0.74, 1, mat("#5a3b2b", 0.7), v, m), this.box(1.1, 0.04, 1.1, c, v, 0.74, m), this.cyl(0.04, 0.05, 0.22, mat(t.accent, 0.5), v, 0.78, m)) : (this.collider(v - 0.4, m - 0.4, v + 0.4, m + 0.4), this.cyl(0.45, 0.45, 0.05, a, v, 0.72, m), this.cyl(0.06, 0.08, 0.72, mat("#2c2c2c", 0.5, 0.4), v, 0, m, this.scene, 10), this.cyl(0.05, 0.04, 0.1, "#f2efe8", v + 0.12, 0.77, m, this.scene, 10));
        let P = o === "restaurant" ? "#6b4a33" : o === "coffee" ? "#3c3c3c" : "#c9a27a";
        l(v - 0.78, m, Math.PI / 2, P), l(v + 0.78, m, -Math.PI / 2, P), i(v - 0.72, m, Math.PI / 2), i(v + 0.72, m, -Math.PI / 2);
      }
      if (o === "coffee") {
        let v = mat("#8a4f3a", 0.95);
        this.solid(0.8, 0.45, 2.6, v, 6.35, -0.9), this.box(0.25, 0.85, 2.6, v, 6.65, 0, -0.9), i(6.2, -1.5, -Math.PI / 2, 0.5), i(6.2, -0.3, -Math.PI / 2, 0.5);
      }
    } else if (o === "convenience") {
      let g = mat("#dfe3e6", 0.6, 0.2), c = ["#d94a3a", "#f0c23c", "#3d8fd6", "#4caf6a", "#ffffff", "#ff8a3d", "#8a4fbf", "#2b2b2b"];
      for (let m of [2, 4]) {
        this.solid(0.7, 1.55, 3.6, g, m, -3.2);
        for (let P = 0; P < 3; P++) for (let h = 0; h < 7; h++) for (let w of [-0.36, 0.36]) this.box(0.08, 0.3, 0.4, c[(h + P * 2 + (w > 0 ? 3 : 0)) % c.length], m + w, 0.2 + P * 0.48, -4.7 + h * 0.5, this.scene, false);
      }
      let v = new THREE6.MeshStandardMaterial({ color: "#dbe9f2", emissive: "#bfe3ff", emissiveIntensity: 0.35, roughness: 0.2 });
      this.solid(0.6, 2.2, 5, mat("#cfd5da", 0.5, 0.3), 6.6, -3), this.box(0.04, 1.9, 4.8, v, 6.28, 0.15, -3, this.scene, false);
      for (let m of [-4.7, -3, -1.3]) this.seats.push({
        x: 5.6,
        z: m,
        h: Math.PI / 2,
        y: 0,
        sit: false,
        taken: false,
        approach: { x: 5.4, z: m }
      });
      for (let m of [-4.2, -2.4]) for (let P of [3, 1]) this.seats.push({
        x: P,
        z: m,
        h: P === 3 ? Math.PI / 2 : -Math.PI / 2,
        y: 0,
        sit: false,
        taken: false,
        approach: { x: P, z: m }
      });
    } else if (o === "barber") {
      let g = new THREE6.MeshStandardMaterial({ color: "#d6e2ea", roughness: 0.05, metalness: 0.9 });
      for (let v of [-4.8, -2.9, -1]) {
        let m = new THREE6.Group();
        m.position.set(5.7, 0, v), m.rotation.y = Math.PI / 2, this.scene.add(m), this.cyl(0.25, 0.32, 0.4, mat("#9ea4a9", 0.3, 0.8), 0, 0, 0, m), this.box(0.62, 0.14, 0.62, mat("#7a1f24", 0.5), 0, 0.42, 0, m), this.box(0.62, 0.7, 0.12, mat("#7a1f24", 0.5), 0, 0.5, -0.3, m), this.collider(5.45, v - 0.3, 5.95, v + 0.3), this.box(0.04, 1.3, 1.1, g, 6.86, 1, v, this.scene, false), this.box(0.3, 0.06, 1.2, mat("#2b2b2e", 0.5), 6.75, 0.95, v), this.seats.push({
          x: 5.7,
          z: v,
          h: Math.PI / 2,
          y: 0.56,
          sit: true,
          taken: false,
          approach: { x: 5, z: v }
        });
      }
      let c = new THREE6.MeshStandardMaterial({ map: stripeTexture("#c8312e", "#f6f1e6", 6), roughness: 0.4 });
      c.map.rotation = 0.6, this.cyl(0.12, 0.12, 0.9, c, 1.4, 1.2, 1.15), this.solid(2.6, 0.45, 0.55, mat("#3b3b3f", 0.6), 3, 0.2), this.seats.push({
        x: 2.4,
        z: 0.2,
        h: Math.PI,
        y: 0.48,
        sit: true,
        taken: false,
        approach: { x: 2.4, z: -0.5 }
      }), this.seats.push({
        x: 3.6,
        z: 0.2,
        h: Math.PI,
        y: 0.48,
        sit: true,
        taken: false,
        approach: { x: 3.6, z: -0.5 }
      });
    }
    let u = mat("#b4673f", 0.8), f = new THREE6.MeshStandardMaterial({ color: "#4f8a4a", roughness: 0.9, flatShading: true });
    for (let [g, c] of [[-6.4, 0.2], [6.4, 0.25]]) {
      if (o === "barber" && g > 0) continue;
      this.cyl(0.22, 0.17, 0.42, u, g, 0, c);
      let v = new THREE6.Mesh(new THREE6.IcosahedronGeometry(0.42, 0), f);
      v.position.set(g, 0.8, c), v.castShadow = true, this.scene.add(v), this.collider(g - 0.25, c - 0.25, g + 0.25, c + 0.25);
    }
  }
  buildBackOfHouse() {
    let e = this.opts.business, t = mat("#b3b9bf", 0.35, 0.6);
    if (this.solid(8, 0.92, 0.7, t, -2.8, -12.5), e === "restaurant" || e === "coffee") {
      this.box(1.4, 0.95, 0.72, mat("#2d3034", 0.5, 0.4), -5.6, 0, -12.5);
      for (let [r, n] of [[-0.35, -0.15], [0.35, -0.15], [-0.35, 0.15], [0.35, 0.15]]) this.cyl(0.14, 0.14, 0.03, "#141414", -5.6 + r, 0.95, -12.5 + n, this.scene, 12);
      this.box(1.6, 0.6, 0.9, t, -5.6, 2.3, -12.45), this.cyl(0.18, 0.2, 0.3, mat("#9aa0a6", 0.3, 0.8), -5.25, 0.98, -12.4, this.scene, 12);
    } else if (e === "bakery") {
      this.box(2, 1.9, 0.9, mat("#3a3b3e", 0.5, 0.4), -5.5, 0, -12.4);
      for (let r of [0.5, 1.1]) this.box(1.6, 0.36, 0.05, new THREE6.MeshStandardMaterial({ color: "#ff9a4a", emissive: "#ff7a2a", emissiveIntensity: 0.8 }), -5.5, r, -11.94, this.scene, false);
    } else e === "barber" && (this.box(0.8, 0.9, 0.7, mat("#eeeeee", 0.4), -5.8, 0, -12.5), this.box(0.8, 0.9, 0.7, mat("#eeeeee", 0.4), -4.9, 0, -12.5));
    this.box(1, 0.06, 0.55, mat("#6f767c", 0.2, 0.7), -1.8, 0.89, -12.45, this.scene, false);
    let o = this.cyl(0.03, 0.03, 0.35, mat("#c9cdd2", 0.2, 0.9), -1.8, 0.92, -12.72);
    this.anchors.sink = { x: -1.8, z: -11.6, r: 1.25, mesh: o }, this.clickables.push(o);
    let A = this.solid(1.9, 0.92, 0.95, t, -3, -9.3);
    this.box(0.5, 0.04, 0.35, mat("#c99a63", 0.7), -3.4, 0.92, -9.3), this.box(0.35, 0.18, 0.35, mat("#e6e2d8", 0.6), -2.6, 0.92, -9.2), this.anchors.prep = { x: -3, z: -9.3, r: 1.6, mesh: A }, this.clickables.push(A);
    let a = mat("#8d949a", 0.5, 0.5);
    this.solid(0.5, 2.1, 4, a, -6.65, -9);
    let s = ["#c8a77a", "#b8946a", "#d4b98e", "#a98a63"];
    for (let r = 0; r < 4; r++) for (let n = 0; n < 6; n++) this.box(0.38, 0.32, 0.5, s[(r + n) % 4], -6.62, 0.1 + r * 0.52, -10.6 + n * 0.62, this.scene, false);
    this.solid(1.1, 2.1, 0.8, mat("#d9dde0", 0.3, 0.4), 0.7, -6.7), this.backStaffSpots.push({ x: -3, z: -10.4, h: 0 }, { x: -5, z: -11.6, h: Math.PI });
    let rb = new THREE6.Group();
    this.scene.add(rb), rb.position.set(-4.7, 0, -6.15), rb.rotation.y = Math.PI;
    this.box(1.5, 1.05, 0.05, mat("#2f3a33", 0.85), 0, 1.25, 0, rb, false);
    this.box(1.62, 0.07, 0.08, mat("#6b533a", 0.8), 0, 2.3, 0.01, rb, false), this.box(1.62, 0.07, 0.08, mat("#6b533a", 0.8), 0, 1.18, 0.01, rb, false);
    this.box(0.07, 1.19, 0.08, mat("#6b533a", 0.8), -0.77, 1.18, 0.01, rb, false), this.box(0.07, 1.19, 0.08, mat("#6b533a", 0.8), 0.77, 1.18, 0.01, rb, false);
    this.rotaSheet = new THREE6.Mesh(new THREE6.PlaneGeometry(1.32, 0.88), new THREE6.MeshStandardMaterial({ roughness: 0.92 }));
    this.rotaSheet.position.set(0, 1.76, 0.035), rb.add(this.rotaSheet), this.setRota(null);
    this.anchors.rota = { x: -4.7, z: -6.95, r: 1.35, mesh: rb }, this.clickables.push(rb);
  }
  buildOffice() {
    let e = mat("#7a5638", 0.6), t = this.solid(2, 0.76, 0.85, e, 4.4, -10.6);
    // The laptop sits at the right-hand end of the desk (x = 5), not in the middle, so it no longer hides Priya's face
    // from the owner's chair (x = 4.4).
    this.box(0.7, 0.45, 0.05, mat("#1f2328", 0.3), 5, 0.8, -10.35);
    let o = this.box(0.62, 0.36, 0.02, new THREE6.MeshStandardMaterial({ color: "#203040", emissive: "#3d7bb0", emissiveIntensity: 0.6 }), 5, 0.86, -10.39);
    o.rotation.y = Math.PI, this.box(0.5, 0.03, 0.18, "#2a2a2a", 5, 0.77, -10.75, this.scene, false), this.anchors.desk = { x: 4.4, z: -11.3, r: 1.3, mesh: t }, this.clickables.push(t), this.cyl(0.26, 0.26, 0.1, "#2c2c30", 4.4, 0.42, -11.55), this.box(0.5, 0.6, 0.08, mat("#2c2c30", 0.6), 4.4, 0.5, -11.85), this.cyl(0.24, 0.24, 0.08, mat("#3a6670", 0.8), 4.4, 0.42, -9.45), this.anchors.priya = { x: 4.4, z: -9.4, r: 1.3 }, this.solid(0.6, 1.3, 1.2, mat("#7c8a93", 0.5, 0.4), 6.6, -12.3), this.solid(0.4, 2, 2.2, e, 6.75, -9);
    for (let n = 0; n < 4; n++) for (let i = 0; i < 6; i++) this.box(0.25, 0.32, 0.1, ["#9b3d3d", "#3b5f8c", "#d1c4a8", "#3f7a5a"][(n + i) % 4], 6.65, 0.15 + n * 0.48, -9.9 + i * 0.33, this.scene, false);
    this.solid(0.6, 0.7, 0.6, mat("#3a3d42", 0.4, 0.7), 2.1, -12.4);
    let A = new THREE6.MeshStandardMaterial({ color: "#4f8a4a", roughness: 0.9, flatShading: true });
    this.cyl(0.2, 0.15, 0.4, mat("#b4673f", 0.8), 2.1, 0, -6.6);
    let a = new THREE6.Mesh(new THREE6.IcosahedronGeometry(0.38, 0), A);
    a.position.set(2.1, 0.75, -6.6), this.scene.add(a);
    let s = new THREE6.Mesh(new THREE6.PlaneGeometry(2.2, 1.2), new THREE6.MeshStandardMaterial({ color: "#8fb8d6", emissive: "#6f9fc4", emissiveIntensity: 0.25, roughness: 0.2 }));
    s.position.set(4.4, 1.9, -12.84), this.scene.add(s);
    let r = mat("#f4f1ea", 0.6);
    this.box(2.4, 0.1, 0.06, r, 4.4, 1.25, -12.83, this.scene, false), this.box(2.4, 0.1, 0.06, r, 4.4, 2.5, -12.83, this.scene, false), this.box(0.08, 1.3, 0.06, r, 4.4, 1.25, -12.82, this.scene, false), this.box(0.1, 1.35, 0.06, r, 3.2, 1.22, -12.83, this.scene, false), this.box(0.1, 1.35, 0.06, r, 5.6, 1.22, -12.83, this.scene, false), this.box(0.5, 0.36, 0.03, mat("#2b2b2b", 0.5), 2.8, 1.8, -12.84, this.scene, false), this.box(0.4, 0.26, 0.02, mat("#8fb38a", 0.8), 2.8, 1.85, -12.82, this.scene, false);
  }
  setShopName(e) {
    let t = this.userSign;
    if (!t) return;
    t.map?.dispose();
    let o = signTexture(e, this.opts.accent, "#fffaf0", { sub: this.opts.tagline });
    t.map = o, t.emissiveMap = o, t.needsUpdate = true;
  }
  setRota(e) {
    let t = this.rotaSheet.material;
    t.map?.dispose(), t.map = paperTexture("THE ROTA", e ?? "nobody on yet"), t.needsUpdate = true;
  }
  setRival(e) {
    let t = this.rivalSign.material, look = e ? RIVAL_LOOKS[e.stance] ?? RIVAL_LOOKS.copycat : null;
    t.map?.dispose(), t.map = e ? signTexture(e.name, look.signBg, look.signInk, { sub: e.sub ?? "Now open" }) : signTexture("", "#2c2a28", "#2c2a28"), t.needsUpdate = true, this.rivalLease.visible = !e, this.rivalInterior.visible = !!e;
    if (this.rivalProps.clear(), !e) return;
    let g = this.rivalProps;
    // an awning in their colours, so you can read the stance from your own doorway
    let aw = this.box(13, 0.12, 1.7, mat(look.awning, 0.8), 0, 2.52, 14.1, g, true);
    aw.rotation.x = 0.26, this.box(13, 0.5, 0.06, mat(look.awning, 0.8), 0, 2.1, 13.33, g, false);
    for (let x of [-6.2, 6.2]) this.box(0.08, 2.5, 0.08, mat("#4a4a4a", 0.5, 0.4), x, 0, 13.35, g, false);
    if (e.stance === "discount") {
      // the A-board, angled to be read from your side of the road
      let board = (dx, rot) => {
        let p = new THREE6.Mesh(new THREE6.PlaneGeometry(1.1, 1.4), new THREE6.MeshStandardMaterial({ map: paperTexture("SALE", "everything must go"), roughness: 0.9, side: THREE6.DoubleSide }));
        p.position.set(dx, 0.78, 12.9), p.rotation.y = rot, g.add(p);
      };
      board(-4.4, Math.PI + 0.22), board(-4.4, Math.PI - 0.22);
      for (let x of [-2.4, 0, 2.4]) this.box(2.1, 0.46, 0.04, mat("#e8c33a", 0.7), x, 1.55, 14.86, g, false);
    } else if (e.stance === "quality") {
      for (let x of [-4.6, 4.6]) {
        this.box(0.78, 0.6, 0.78, mat("#6c6356", 0.9), x, 0, 13.5, g), this.cyl(0.3, 0.26, 0.5, mat("#3f6b4f", 0.85), x, 0.6, 13.5, g, 10);
        let t2 = new THREE6.Mesh(new THREE6.IcosahedronGeometry(0.34, 0), mat("#4f8a4a", 0.9));
        t2.position.set(x, 1.15, 13.5), t2.castShadow = true, g.add(t2);
      }
      this.box(9, 0.07, 0.07, mat("#d8c7a6", 0.7), 0, 2.02, 13.3, g, false);
    } else {
      let p = new THREE6.Mesh(new THREE6.PlaneGeometry(1.2, 1.5), new THREE6.MeshStandardMaterial({ map: paperTexture("SAME", "only cheaper"), roughness: 0.9, side: THREE6.DoubleSide }));
      p.position.set(4.3, 0.82, 12.95), p.rotation.y = Math.PI - 0.12, g.add(p);
    }
  }
  setMenu(e, t, o) {
    let A = this.menuBoard.material;
    A.map?.dispose(), A.map = menuBoardTexture(e, t, o, this.opts.accent === "#3d9be9" ? "#7cc4ff" : "#f2c86b"), A.needsUpdate = true;
  }
  setRenovating(e) {
    if (this.renoProps.clear(), this.closed = !!e, !e) return;
    let cone = mat("#ff7a2a", 0.6), ply = mat("#8f6334", 0.95), batten = mat("#5e4021", 0.9),
      steel = mat("#8d949b", 0.45, 0.7);
    for (let x of [-5.5, -3, 3, 5.5]) {
      let c = new THREE6.Mesh(new THREE6.ConeGeometry(0.2, 0.6, 14), cone);
      c.position.set(x, 0.3, 3.3), c.castShadow = true, this.renoProps.add(c);
    }
    // plywood across both windows and the doorway, battens on the outside
    for (let [x0, x1] of [[-7, -1], [1, 7], [-1, 1]]) {
      let w = x1 - x0, h = x0 === -1 ? 2.7 : 2.15, y = x0 === -1 ? 0 : 0.56;
      this.box(w - 0.06, h, 0.08, ply, (x0 + x1) / 2, y, 1.02, this.renoProps);
      for (let yy of [y + h * 0.26, y + h * 0.74]) this.box(w - 0.12, 0.13, 0.06, batten, (x0 + x1) / 2, yy, 1.08, this.renoProps, false);
      for (let xx of [x0 + 0.25, x1 - 0.25]) this.box(0.13, h - 0.1, 0.06, batten, xx, y + 0.05, 1.08, this.renoProps, false);
    }
    // a light scaffold frame standing off the front
    for (let x of [-6.7, -2.3, 2.3, 6.7]) this.box(0.09, 2.95, 0.09, steel, x, 0, 1.92, this.renoProps, false);
    for (let y of [1.25, 2.55]) this.box(13.7, 0.07, 0.07, steel, 0, y, 1.92, this.renoProps, false);
    for (let [x, dir] of [[-4.5, 1], [4.5, -1]]) {
      let d = this.box(4.3, 0.06, 0.06, steel, x, 1.85, 1.92, this.renoProps, false);
      d.rotation.z = dir * 0.3;
    }
    this.box(13.7, 0.07, 0.95, mat("#a9afb4", 0.85), 0, 2.62, 2.3, this.renoProps, false);
    let sign = new THREE6.Mesh(new THREE6.PlaneGeometry(1.9, 1.2), new THREE6.MeshStandardMaterial({ map: paperTexture("CLOSED", "reopening bigger"), roughness: 0.9 }));
    sign.position.set(0, 1.62, 1.1), this.renoProps.add(sign);
  }
  setSeason(e) {
    let t = e === 12 || e <= 2 ? "winter" : e <= 5 ? "spring" : e <= 8 ? "summer" : "autumn", o = {
      spring: ["#6aa04e", "#86b45a", "#d99ab0"],
      summer: ["#4f8a3c", "#5f9a45", "#467d36"],
      autumn: ["#c9772f", "#b8452c", "#d9a23a"],
      winter: ["#8c9a8c", "#a7b2ab", "#7f8a83"]
    };
    if (this.foliage.forEach((A, a) => A.color.set(o[t][a % 3])), this.hedgeMat.color.set(t === "winter" ? "#6f7f6a" : t === "autumn" ? "#6b7a3a" : "#4d7a3f"), j.grass().color.set(t === "winter" ? "#d9dfe0" : t === "autumn" ? "#c9b98a" : "#ffffff"), this.skyMat.uniforms.cover.value = t === "winter" ? 0.62 : t === "autumn" ? 0.5 : 0.4, this.snow && (this.snow.removeFromParent(), this.snow = null), t === "winter") {
      let A = new Float32Array(6600);
      for (let s = 0; s < 2200; s++) A[s * 3] = (Math.random() - 0.5) * 70, A[s * 3 + 1] = Math.random() * 20, A[s * 3 + 2] = (Math.random() - 0.5) * 70;
      let a = new THREE6.BufferGeometry();
      a.setAttribute("position", new THREE6.BufferAttribute(A, 3)), this.snow = new THREE6.Points(a, new THREE6.PointsMaterial({ color: "#ffffff", size: 0.07, transparent: true, opacity: 0.85, depthWrite: false })), this.snow.frustumCulled = false, this.scene.add(this.snow);
    }
  }
  setTime(e) {
    this.t = e;
    let t = [
      {
        t: 0,
        top: "#7fb0e2",
        bottom: "#f2e2cf",
        sun: "#ffd9ae",
        si: 2.6,
        hemi: 0.35,
        el: 0.38,
        az: 1.05,
        env: 0.85
      },
      {
        t: 0.45,
        top: "#4f8fd8",
        bottom: "#d9e7f1",
        sun: "#fff4e4",
        si: 3.4,
        hemi: 0.4,
        el: 0.95,
        az: 0.15,
        env: 1
      },
      {
        t: 0.8,
        top: "#6787bf",
        bottom: "#f0c49a",
        sun: "#ffc08a",
        si: 2.6,
        hemi: 0.32,
        el: 0.42,
        az: -0.75,
        env: 0.85
      },
      {
        t: 1,
        top: "#1f2d55",
        bottom: "#e48f62",
        sun: "#ff8c52",
        si: 1.3,
        hemi: 0.18,
        el: 0.12,
        az: -1.1,
        env: 0.55
      }
    ], o = 0;
    for (; o < t.length - 2 && e > t[o + 1].t; ) o++;
    let A = t[o], a = t[o + 1], s = Math.max(0, Math.min(1, (e - A.t) / (a.t - A.t))), r = (u, f) => u + (f - u) * s, n = (u, f) => new THREE6.Color(u).lerp(new THREE6.Color(f), s), i = this.skyMat.uniforms;
    if (i.top.value.copy(n(A.top, a.top)), i.bottom.value.copy(n(A.bottom, a.bottom)), i.sunColor.value.copy(n(A.sun, a.sun)), this.scene.fog.color.copy(n(A.bottom, a.bottom)).lerp(n(A.top, a.top), 0.2), this.sun.color.copy(n(A.sun, a.sun)), this.sun.intensity = r(A.si, a.si), this.hemi.intensity = r(A.hemi, a.hemi), this.sunEl = r(A.el, a.el), this.sunAz = r(A.az, a.az), i.sunDir.value.set(Math.sin(this.sunAz) * Math.cos(this.sunEl), Math.sin(this.sunEl), Math.cos(this.sunAz) * Math.cos(this.sunEl)).normalize(), this.envMaps.length) {
      let u = this.envMaps[0];
      for (let f of this.envMaps) Math.abs(f.t - e) < Math.abs(u.t - e) && (u = f);
      this.scene.environment = u.tex;
    }
    this.envIntensity = r(A.env, a.env);
    let l = Math.max(0, (e - 0.72) / 0.28);
    this.bulbMat.emissiveIntensity = 0.4 + l * 2.6, this.windowLit.emissiveIntensity = l * 1.5, this.shopGlassOut.emissiveIntensity = l * 0.35;
    for (let u of this.streetLights) u.intensity = l * 30;
    for (let u of this.interiorLights) u.intensity = (this.firstPerson ? 7 : 3) + l * 8;
    this.userSign && (this.userSign.emissiveIntensity = this.closed ? 0 : l * 0.6);
    for (let u of this.signMats) u.emissiveIntensity = l * 0.45;
  }
  setSignals(e, t) {
    for (let o of this.signals) {
      let A = o.axis === "main" ? e : t;
      o.r.emissiveIntensity = A === "r" ? 3 : 0.04, o.y.emissiveIntensity = A === "y" ? 3 : 0.04, o.g.emissiveIntensity = A === "g" ? 3 : 0.04;
    }
  }
  update(e, t, o, A, a) {
    this.clock += e;
    let s = 60;
    this.sun.position.set(t.x + Math.sin(this.sunAz) * Math.cos(this.sunEl) * s, Math.sin(this.sunEl) * s, t.z + Math.cos(this.sunAz) * Math.cos(this.sunEl) * s), this.sun.target.position.copy(t), this.sky.position.copy(o), this.skyMat.uniforms.time.value = this.clock;
    let r = A && !this.firstPerson;
    if (r !== this.cutaway) {
      this.cutaway = r;
      for (let f of this.roofParts) f.visible = !r;
      for (let f of this.ceiling) f.visible = !r;
    }
    for (let f of this.walls) {
      let g = false;
      if (r) {
        let c = (o.x - f.px) * f.nx + (o.z - f.pz) * f.nz, v = (a.x - f.px) * f.nx + (a.z - f.pz) * f.nz;
        g = Math.sign(c) !== Math.sign(v);
      }
      f.full.visible = !g, f.short && (f.short.visible = g);
    }
    if (this.snow) {
      let f = this.snow.geometry.attributes.position;
      for (let g = 0; g < f.count; g++) {
        let c = f.getY(g) - e * 1.3;
        c < 0 && (c += 20), f.setY(g, c), f.setX(g, f.getX(g) + Math.sin(c + g) * e * 0.2);
      }
      f.needsUpdate = true, this.snow.position.set(t.x, 0, t.z);
    }
    let n = t.x - o.x, i = t.y - o.y, l = t.z - o.z, u = n * n + i * i + l * l || 1;
    for (let f of this.crowns) {
      if (this.firstPerson) {
        f.g.visible = true;
        continue;
      }
      let g = Math.max(0, Math.min(1, ((f.x - o.x) * n + (f.y - o.y) * i + (f.z - o.z) * l) / u)), c = o.x + n * g - f.x, v = o.y + i * g - f.y, m = o.z + l * g - f.z;
      f.g.visible = !(g < 0.92 && c * c + v * v + m * m < f.r * f.r);
    }
    for (let f of this.flags) f.rotation.y = Math.sin(this.clock * 2.1) * 0.25;
  }
};
function groupOf(a, b) {
  let g = new THREE6.Group();
  return a.parent?.add(g), g.add(a, b), g;
}
var $ = (id) => document.getElementById(id), money = (n) => {
  let r = Math.round(n);
  return (r < 0 ? "\u2212$" : "$") + Math.abs(r).toLocaleString("en-US");
}, signed = (n) => (n >= 0 ? "+" : "") + money(n).replace("\u2212", "\u2212"), esc = (s) => s.replace(/[&<>"]/g, (c2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c2]), clean = (s) => s.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, "").trim();
function refreshHud(s) {
  $("monthOf").textContent = `Month ${Math.min(s.month + 1, s.maxMonths)} of ${s.maxMonths}`, $("date").textContent = `${monthName(s.month + 1)} \xB7 Yr ${yearOf(s.month + 1)}`;
  let c2 = $("cash");
  // Money that changes while you watch is money you notice changing.
  lastCash !== null && lastCash !== s.cash && Math.abs(s.cash - lastCash) > 1 ? countUp(c2, s.cash, 650) : c2.textContent = money(s.cash),
  lastCash = s.cash, c2.classList.toggle("neg", s.cash < 0), $("rep").textContent = String(Math.round(s.reputation));
  let e = $("energy"), tier = energyTier(s.energy), lab = $("energyState");
  e.style.width = `${Math.max(0, Math.min(100, s.energy))}%`, e.style.background = tier.tone, lab && (lab.textContent = tier.name, lab.dataset.tier = tier.id);
  lastTier && lastTier !== tier.id && ENERGY_TIERS.findIndex((t) => t.id === tier.id) > ENERGY_TIERS.findIndex((t) => t.id === lastTier) && toast(tier.id === "spent" ? "\u{1F6CF}\uFE0F You are done for the month. Close the books and sleep." : tier.id === "empty" ? "\u{1F62B} Running on empty \u2014 no more jobs until you rest." : `\u{1F634} ${tier.name}. Everything takes longer now.`, tier.id === "tired" ? "" : "bad");
  lastTier = tier.id, $("ap").textContent = String(s.ap), Pf(s);
}
var lastTier = null, lastCash = null;
function renderTasks(items, title) {
  $("tasksTitle").textContent = title;
  let ol = $("taskList");
  ol.innerHTML = "";
  for (let it of items) {
    let li = document.createElement("li");
    it.done && (li.className = "done"), it.final && (li.className = "final"), li.innerHTML = `<span class="dot"></span><span>${esc(it.label)}</span><span class="where">${esc(it.where)}</span>`, it.onClick && !it.done && li.addEventListener("click", it.onClick), ol.appendChild(li);
  }
}
function toast(text, kind = "") {
  let box = $("toasts"), t = document.createElement("div");
  for (t.className = `toast ${kind}`, t.textContent = clean(text), box.appendChild(t); box.children.length > 3; ) box.firstChild.remove();
  setTimeout(() => t.remove(), 6500);
}
var slateTimer = 0;
function slate(title, text, ms = 9e3) {
  let el = $("slate");
  el.innerHTML = `<span class="lbl">${esc(title)}</span><p>${esc(text)}</p><span class="lbl">Tap to dismiss</span>`, el.hidden = false, clearTimeout(slateTimer), slateTimer = window.setTimeout(() => el.hidden = true, ms), el.onclick = () => el.hidden = true;
}
var dialogKey = null, dialogOpen = false;
function openDialog(spec) {
  let el = $("dialog");
  dialogOpen = true;
  let idx = 0, typing = 0, full = "", shown = 0, phase = "lines",
    speaker = spec.speaker ?? talkPartner ?? null,
    said = [];
  el.innerHTML = `
    <div class="who"><i style="background:${spec.color}"></i><b>${esc(spec.name)}</b><span>${esc(spec.role)}</span>${spec.title ? `<span class="title">${esc(spec.title)}</span>` : ""}</div>
    <div class="line" id="dlgLine"></div>
    <div class="more" id="dlgMore"></div>
    <div class="opts" id="dlgOpts" hidden></div>`;
  let lineEl = $("dlgLine"), moreEl = $("dlgMore"), optsEl = $("dlgOpts"), reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    // they speak in the bubble; the card is for your half of the exchange
    inBubble = () => !!speaker && phase !== "options",
    hint = () => inBubble() ? touchy ? "Tap to continue" : "Space" : touchy ? "Tap to continue" : "Space to continue",
    paint = () => {
      let part = full.slice(0, shown);
      inBubble() ? bubbleSay(speaker, spec.name, part, shown >= full.length ? hint() : "") : (bubbleHide(), lineEl.textContent = part, moreEl.textContent = shown >= full.length ? hint() : "");
      el.hidden = inBubble();
    },
    type = (text) => {
    if (full = text, shown = 0, clearInterval(typing), spec.onLine?.(true), reduce) {
      shown = full.length, paint(), spec.onLine?.(false);
      return;
    }
    paint(), typing = window.setInterval(() => {
      shown = Math.min(full.length, shown + 2), paint(), shown >= full.length && (clearInterval(typing), spec.onLine?.(false));
    }, 16);
  }, finishTyping = () => shown < full.length ? (clearInterval(typing), shown = full.length, paint(), spec.onLine?.(false), true) : false, showOptions = () => {
    // everything they just said, so you can re-read it while you decide
    phase = "options", bubbleHide(), el.hidden = false, lineEl.textContent = said.join("\n\n"), moreEl.textContent = touchy ? "" : "Press a number to choose", optsEl.hidden = false, optsEl.innerHTML = "", spec.options.forEach((o, i) => {
      let b = document.createElement("button");
      b.type = "button", b.className = "opt", b.disabled = !!o.disabled;
      let cost = o.costText ? `<span class="cost ${o.costKind ?? "neg"}">${esc(o.costText)}</span>` : o.cost ? `<span class="cost neg">\u2212${money(o.cost).replace("$", "$")}</span>` : '<span class="cost zero">no cost</span>';
      b.innerHTML = `<span class="k">${i + 1}</span><span><b>${esc(o.label)}</b>${o.hint ? `<small>${esc(o.hint)}</small>` : ""}</span>${cost}`, b.addEventListener("click", () => pick2(i)), optsEl.appendChild(b);
    }), optsEl.querySelector("button:not([disabled])")?.focus({ preventScroll: true });
  }, pick2 = (i) => {
    if (phase !== "options" || spec.options[i]?.disabled) return;
    let reaction = spec.onPick?.(i) ?? null;
    optsEl.hidden = true, reaction ? (phase = "result", said = [], type(reaction)) : close();
  }, advance = () => {
    if (!finishTyping()) if (phase === "lines") {
      if (idx++, idx < spec.lines.length) {
        type(spec.lines[idx]), said.push(spec.lines[idx]);
        return;
      }
      if (spec.options?.length) {
        showOptions();
        return;
      }
      close();
    } else phase === "result" && close();
  }, close = () => {
    clearInterval(typing), bubbleHide(), el.hidden = true, dialogOpen = false, dialogKey && window.removeEventListener("keydown", dialogKey, true), dialogKey = null, spec.onLine?.(false), spec.onClose(), resumeIfIdle();
  };
  bubble.advance = advance;
  if (lineEl.addEventListener("click", advance), moreEl.addEventListener("click", advance), $("bubble").onclick = advance, dialogKey = (e) => {
    if (phase === "options" && /^[1-9]$/.test(e.key)) {
      e.preventDefault(), e.stopPropagation(), pick2(Number(e.key) - 1);
      return;
    }
    phase !== "options" && (e.key === " " || e.key === "Enter" || e.key === "e" || e.key === "E") && (e.preventDefault(), e.stopPropagation(), advance()), e.key === "Escape" && !spec.options?.length && (e.preventDefault(), close());
  }, window.addEventListener("keydown", dialogKey, true), !spec.lines.length) {
    el.hidden = false, spec.options?.length && showOptions();
    return;
  }
  type(spec.lines[0]), said.push(spec.lines[0]);
}
// The bubble is an HTML card pinned over the speaker's head, the same trick the
// name tags use. If they drift off screen it clamps to the edge and drops its
// tail rather than vanishing, so a conversation can never strand you.
var bubble = { on: false, person: null, advance: null };
function bubbleSay(person, who, text, more) {
  let el = $("bubble");
  if (!el) return;
  bubble.on = true, bubble.person = person;
  let html = `<span class="who">${esc(who)}</span>${esc(text)}${more ? `<span class="more">${esc(more)}</span>` : ""}`;
  el.dataset.html !== html && (el.innerHTML = html, el.dataset.html = html), updateBubble();
}
function bubbleHide() {
  bubble.on = false, bubble.person = null;
  let el = $("bubble");
  el && (el.hidden = true);
}
function updateBubble() {
  let el = $("bubble");
  if (!el) return;
  let p = bubble.person;
  if (!bubble.on || !p || !world || mode !== "play" || traveling) {
    el.hidden = true;
    return;
  }
  let w = canvas2.clientWidth, h = canvas2.clientHeight;
  v3.set(p.x, p.root.position.y + (p.sitting ? 1.7 : 2.1) * p.scale, p.z).project(camera);
  let behind = v3.z >= 1, x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
  behind && (x = w - x, y = h);
  let cx = Math.max(90, Math.min(w - 90, x)), cy = Math.max(110, Math.min(h - 40, y)),
    clamped = behind || Math.abs(cx - x) > 1 || Math.abs(cy - y) > 1;
  el.hidden = false, el.classList.toggle("adrift", clamped), el.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -100%)`;
}
// What an option really costs, for the right-hand column of the decision box. The game used to show "no cost" for
// options that charge through an action (renovation, team bonus, new product line), and put some prices in brackets
// after the name. Now: the price is taken out of the name and shown on the right ("\u2212$600", "\u2212$800/mo", "+$1,800").
function optionPrice(o) {
  let m = /\s*\((\+)?\$([\d,]+)(\/mo)?\)\s*$/.exec(o.label);
  if (m) return { label: o.label.slice(0, m.index), text: `${m[1] ? "+" : "\u2212"}$${m[2]}${m[3] ?? ""}`, kind: m[1] ? "pos" : "neg" };
  if (o.cost) return o.cost < 0 ? { label: o.label, text: `+$${Math.round(-o.cost).toLocaleString("en-US")}`, kind: "pos" } : { label: o.label, text: `\u2212$${Math.round(o.cost).toLocaleString("en-US")}`, kind: "neg" };
  return { label: o.label, text: null, kind: "zero" };
}
function cardDialogSpec(card, s) {
  let c2 = card.speaker === "narrator" ? null : CAST[card.speaker];
  return {
    name: c2?.name ?? "Narrator",
    role: c2?.role ?? "",
    color: c2?.look.clothes ?? "#888",
    title: card.title,
    lines: card.lines.length ? card.lines : ["\u2026"],
    options: card.options.map((o) => {
      let p = optionPrice(o), en = o.energy ? canSpendEnergy(s, o.energy) : { ok: true },
        hint = o.energy ? en.ok ? `${o.hint} \xB7 ${o.energy} energy` : en.why : o.hint;
      return { label: p.label, hint, cost: o.cost, costText: p.text, costKind: p.kind, disabled: !en.ok };
    })
  };
}
var panelClose = null, panelOpen = false, panelLocked = false;
function openPanel(title, html, onClose, opts = {}) {
  let el = $("panel");
  return el.innerHTML = `<header><h2>${esc(title)}</h2>${opts.noClose ? "" : '<button class="x" type="button" id="panelX">Close</button>'}</header><div class="body">${html}</div>`, el.hidden = false, panelOpen = true, panelLocked = !!opts.noClose, panelClose = () => {
    el.hidden = true, panelOpen = false, panelLocked = false, panelClose = null, onClose?.(), resumeIfIdle();
  }, opts.noClose || $("panelX").addEventListener("click", () => panelClose?.()), el;
}
function closePanel() {
  panelClose?.();
}
function lineChart(values, opts) {
  let w = opts.w ?? 640, A = opts.h ?? 150, padL = 56, padR = 12, padT = 12, padB = 22;
  if (values.length < 2) return `<p class="note">The ${opts.label.toLowerCase()} chart fills in after your second month.</p>`;
  let min = Math.min(0, ...values), max = Math.max(...values, 1), x = (i) => padL + i / (values.length - 1) * (w - padL - padR), y = (v) => padT + (1 - (v - min) / (max - min || 1)) * (A - padT - padB), pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" "), area = `${x(0)},${y(Math.max(min, 0))} ${pts} ${x(values.length - 1)},${y(Math.max(min, 0))}`, ticks = [min, (min + max) / 2, max], last = values[values.length - 1];
  return `<svg class="chart" viewBox="0 0 ${w} ${A}" role="img" aria-label="${esc(opts.label)} by month">
    ${ticks.map((t) => `<line x1="${padL}" x2="${w - padR}" y1="${y(t)}" y2="${y(t)}" stroke="rgba(233,228,214,0.1)"/><text x="${padL - 6}" y="${y(t) + 3}" text-anchor="end">${money(t).replace("$", "$")}</text>`).join("")}
    ${min < 0 ? `<line x1="${padL}" x2="${w - padR}" y1="${y(0)}" y2="${y(0)}" stroke="rgba(233,228,214,0.35)" stroke-dasharray="3 3"/>` : ""}
    <polygon points="${area}" fill="rgba(72,196,134,0.14)"/>
    <polyline points="${pts}" fill="none" stroke="#48c486" stroke-width="2.2" stroke-linejoin="round"/>
    <circle cx="${x(values.length - 1)}" cy="${y(last)}" r="4" fill="#48c486"/>
    <text x="${padL}" y="${A - 4}">M1</text><text x="${w - padR}" y="${A - 4}" text-anchor="end">M${values.length}</text>
  </svg>`;
}
function countUp(el, to, ms = 900, fmt = money) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return el && (el.textContent = fmt(to));
  let t0 = performance.now(), step = (now) => {
    let k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(Math.round(to * e)), k < 1 && requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// The rows arrive in the order an accountant would read them out.
function revealRows(root, sel2, gap = 110) {
  let rows = [...root.querySelectorAll(sel2)];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return rows.forEach((r) => r.classList.remove("hushed"));
  rows.forEach((r, i) => setTimeout(() => r.classList.remove("hushed"), i * gap));
  return rows.length * gap;
}
// The one line that explains the month: whichever number moved furthest from
// the month before it, named out loud.
function biggestSwing(r, prev) {
  if (!prev) return null;
  let lines = [
    ["took in", r.revenue, prev.revenue, 1],
    ["spent on stock", r.cogs, prev.cogs, -1],
    ["paid in wages", r.wages, prev.wages, -1],
    ["paid in rent", r.rent, prev.rent, -1],
    ["paid on overheads", r.overhead, prev.overhead, -1],
    ["spent on advertising", r.marketingCost, prev.marketingCost, -1],
    ["threw away", r.waste ?? 0, prev.waste ?? 0, -1]
  ].map(([label, now, was, dir]) => ({ label, d: (now ?? 0) - (was ?? 0), dir }));
  let top = lines.sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
  if (!top || Math.abs(top.d) < 150) return null;
  let good = top.d * top.dir > 0;
  return { text: `You ${top.label} ${money(Math.abs(top.d))} ${top.d > 0 ? "more" : "less"} than last month.`, good };
}
function plTable(r) {
  let row = (k, v, cls = "") => `<tr class="${cls} hushed"><td>${k}</td><td class="${v < 0 ? "neg" : ""}">${money(v)}</td></tr>`;
  return `<table class="pl">
    ${row("Revenue", r.revenue)}
    ${row("Cost of goods", -r.cogs)}
    ${r.waste ? row("Stock thrown away", -r.waste) : ""}
    ${row("Rent", -r.rent)}
    ${row("Wages", -r.wages)}
    ${row("Overhead", -r.overhead)}
    ${r.marketingCost ? row("Marketing", -r.marketingCost) : ""}
    ${r.interestPaid ? row("Loan interest", -r.interestPaid) : ""}
    ${r.taxes ? row("Quarterly tax", -r.taxes) : ""}
    ${r.ventureProfit ? row("Other locations", r.ventureProfit) : ""}
    ${row("Profit", r.profit, "total")}
  </table>`;
}
function cashBridge(r) {
  if (r.stockBought == null) return '<p class="note">No stock movement recorded for this month.</p>';
  let row = (k, v, cls = "") => `<tr class="${cls}"><td>${k}</td><td class="${v < 0 ? "neg" : ""}">${money(v)}</td></tr>`,
    sold = r.cogs + (r.waste ?? 0),
    moved = r.profit + sold - r.stockBought;
  return `<table class="pl">
    ${row("Profit on paper", r.profit)}
    ${row("Goods you sold", sold)}
    ${row("Stock you bought", -r.stockBought)}
    ${row("Cash actually moved", moved, "total")}
  </table>
  <p class="note" style="margin-top:8px">You pay for goods when you buy them, not when you sell them. Selling more means buying more first.</p>`;
}
var bar = (label, v, color = "var(--cash)") => `<div class="bar"><span>${label}</span><span class="meter"><i style="width:${Math.max(0, Math.min(100, v))}%;background:${color}"></i></span><span class="num">${Math.round(v)}</span></div>`;
function booksHtml(e) {
  let biz = BUSINESSES.find((b) => b.id === e.business), loc = LOCATIONS.find((l) => l.id === e.location), last = e.history[e.history.length - 1], phase = phaseDisplay(e.macro.phase), cap = Math.round(biz.baseCapacityPerDay * TIER_CAPACITY_MULT[e.storeTier - 1] * 30);
  return `
    <div class="figs">
      <div class="fig"><span class="lbl">Cash</span><b class="${e.cash < 0 ? "neg" : ""}">${money(e.cash)}</b></div>
      <div class="fig"><span class="lbl">Loan</span><b>${money(e.loan)}</b></div>
      <div class="fig"><span class="lbl">Rate</span><b>${e.interestRate.toFixed(1)}%</b></div>
      <div class="fig"><span class="lbl">Stock on the shelf</span><b>${money(e.stock ?? 0)}</b></div>
      <div class="fig"><span class="lbl">Last month</span><b class="${last ? last.profit >= 0 ? "pos" : "neg" : ""}">${last ? signed(last.profit) : "\u2014"}</b></div>
    </div>
    <div><h3 class="sec-h">Cash by month</h3>${lineChart(e.history.map((r) => r.cash), { label: "Cash" })}</div>
    <div class="grid2">
      <div><h3 class="sec-h">${last ? `${monthName(last.month)} P&amp;L` : "P&amp;L"}</h3>${last ? plTable(last) : '<p class="note">Your first month is still open. Close it with Priya in the office to see the numbers.</p>'}</div>
      <div><h3 class="sec-h">Profit vs cash</h3>${last ? cashBridge(last) : '<p class="note">Close your first month to see how profit and cash come apart.</p>'}</div>
      <div><h3 class="sec-h">Health</h3>
        ${bar("Reputation", e.reputation)}
        ${bar("Staff morale", e.morale, e.morale < 45 ? "var(--loss)" : "var(--cash)")}
        ${bar("Freshness", 100 - e.fatigue, e.fatigue > 55 ? "var(--alert)" : "var(--cash)")}
        ${bar("Premises", e.condition, e.condition < 50 ? "var(--alert)" : "var(--cash)")}
        <p class="note" style="margin-top:8px">${Math.round(e.loyalty)} regulars \xB7 ${last ? `${last.customers.toLocaleString()} customers last month of ~${cap.toLocaleString()} you can serve` : `room for ~${cap.toLocaleString()} customers a month`}</p>
      </div>
    </div>
    <div class="grid2">
      <div><h3 class="sec-h">Your energy</h3>${energyHtml(e)}</div>
      <div><h3 class="sec-h">What everything costs you</h3>${energyPriceHtml(e)}</div>
    </div>
    <div class="grid2">
      <div><h3 class="sec-h">How you run it</h3><div class="pillrow">
        <span class="pill">${biz.name}</span><span class="pill">${loc.name}</span>
        <span class="pill">Prices: ${PRICE_LEVELS.find((p) => p.id === e.priceLevel).name}</span>
        <span class="pill">Ads: ${MARKETING_TIERS.find((m) => m.id === e.marketingTier).name}</span>
        <span class="pill">${e.staff} staff</span><span class="pill">Store tier ${e.storeTier}</span>
        <span class="pill">${e.productLines} new lines</span>
      </div></div>
      <div><h3 class="sec-h">The market</h3>
        <p class="note">Economy: <b>${phase.label}</b> \xB7 inflation ${e.macro.inflationYoY.toFixed(1)}% a year${last ? ` \xB7 your share ${Math.round(last.marketShare * 100)}%` : ""}</p>
        ${e.competitors.length ? `<ul class="news">${e.competitors.map((c2) => `<li><b>${esc(c2.name)}</b>, ${STANCE_DESC[c2.stance]}</li>`).join("")}</ul>` : '<p class="note">No rivals on the block yet. The storefront across the street is still for lease.</p>'}
      </div>
    </div>
    ${e.roster.length ? `<div><h3 class="sec-h">Your team</h3><div class="pillrow">${e.roster.map((m) => `<span class="pill">${esc(m.name)}${m.role === "manager" ? " \xB7 manager" : ""} \xB7 skill ${m.skill} \xB7 morale ${Math.round(m.morale)}</span>`).join("")}</div></div>` : ""}
  `;
}
// Where this month's energy went, and what the rest of it would buy. Both read
// the same numbers the game charges, so the table cannot drift from the game.
function energyHtml(e) {
  let tier = energyTier(e.energy), log = e.energyLog ?? [],
    spent = log.filter((r) => r.delta < 0).reduce((a, r) => a + r.delta, 0),
    gained = log.filter((r) => r.delta > 0).reduce((a, r) => a + r.delta, 0);
  return `
    ${bar("Energy", e.energy, tier.tone)}
    <p class="note" style="margin-top:8px"><b>${tier.name}.</b> ${tier.pace < 1 ? `You move at ${Math.round(tier.pace * 100)}% of your normal pace.` : "You are moving at full pace."}</p>
    ${log.length ? `<dl class="fit-rows" style="margin-top:10px">
      ${log.map((r) => `<div><dt>${esc(r.label)}</dt><dd class="${r.delta < 0 ? "neg" : "pos"}">${r.delta > 0 ? "+" : ""}${r.delta}</dd></div>`).join("")}
      <div><dt><b>This month</b></dt><dd><b>${gained ? `+${gained}` : "0"} / ${spent || 0}</b></dd></div>
    </dl>` : '<p class="note">Nothing has cost you anything yet this month.</p>'}`;
}
function energyPriceHtml(e) {
  return energyPriceList(e).map((g) => `
    <h4 class="sec-h" style="font-size:12px;margin:10px 0 2px">${g.group}</h4>
    <dl class="fit-rows">
      ${g.rows.map((r) => `<div><dt${r.done ? ' style="opacity:.45"' : ""}>${esc(r.name)}${r.done ? " \xB7 done" : ""}</dt><dd class="${r.cost < 0 ? "pos" : "neg"}">${r.cost < 0 ? "+" : "\u2212"}${Math.abs(r.cost)}</dd></div>`).join("")}
    </dl>`).join("");
}
function recapHtml(e, story, next) {
  let r = e.record, prev = e.state.history[e.state.history.length - 2], swing = biggestSwing(r, prev),
    // the month's event is pushed into eventLabels as well, so it used to print twice
    extra = r.eventLabels.filter((h) => h !== e.eventHeadline);
  return `
    <div class="recap-head"><span class="big ${r.profit >= 0 ? "pos" : "neg"}" id="recapBig">${r.profit < 0 ? "\u2212$0" : "$0"}</span><span class="note">${r.customers.toLocaleString()} customers \xB7 cash now ${money(r.cash)}</span></div>
    ${swing ? `<p class="swing ${swing.good ? "pos" : "neg"} hushed" id="recapSwing">${esc(swing.text)}</p>` : ""}
    <p class="story">${esc(story)}</p>
    <div class="grid2">
      <div><h3 class="sec-h">P&amp;L</h3>${plTable(r)}</div>
      <div><h3 class="sec-h">On the block</h3>
        <ul class="news">
          ${e.eventHeadline ? `<li class="hushed ${e.eventGood ? "pos" : "neg"}">${esc(clean(e.eventHeadline))}</li>` : ""}
          ${e.headlines.map((h) => `<li class="hushed">${esc(clean(h))}</li>`).join("")}
          ${extra.map((h) => `<li class="hushed">${esc(clean(h))}</li>`).join("")}
          ${!e.eventHeadline && !e.headlines.length && !extra.length ? '<li class="hushed">A quiet month on the street.</li>' : ""}
        </ul>
      </div>
    </div>
    <div class="go-row"><button class="primary" type="button" id="recapGo">Open ${esc(next)}</button></div>`;
}
function ml(e) {
  return `<p class="story">${esc(e)}</p><p class="note">Every full day away runs one month on autopilot, up to three at a time. The shop stays open without you, but nobody makes the calls you would have.</p>
    <div class="go-row"><button class="primary" type="button" id="awayGo">Back to work</button></div>`;
}
function bankHtml(s) {
  let canBorrow = s.loan + LOAN_STEP <= LOAN_CAP && s.ap >= LOAN_AP, canRepay = s.loan > 0 && s.cash >= Math.min(LOAN_STEP, s.loan);
  return `
    <div class="figs">
      <div class="fig"><span class="lbl">Your loan</span><b>${money(s.loan)}</b></div>
      <div class="fig"><span class="lbl">Rate</span><b>${s.interestRate.toFixed(1)}%</b></div>
      <div class="fig"><span class="lbl">Credit line</span><b>${money(LOAN_CAP - s.loan)}</b></div>
    </div>
    <p class="note">Walking in off-schedule takes groundwork: ${LOAN_AP} AP per loan. You earn AP by pitching in around the shop.</p>
    <div class="choice-list">
      <button class="choice" type="button" id="bankBorrow" ${canBorrow ? "" : "disabled"}><b>Borrow ${money(LOAN_STEP)}</b><span class="num">${LOAN_AP} AP</span><small>${s.ap < LOAN_AP ? `You have ${s.ap} AP.` : s.loan + LOAN_STEP > LOAN_CAP ? "Credit line maxed out." : `Interest at ${s.interestRate.toFixed(1)}% a year.`}</small></button>
      <button class="choice" type="button" id="bankRepay" ${canRepay ? "" : "disabled"}><b>Repay ${money(Math.min(LOAN_STEP, s.loan || LOAN_STEP))}</b><span class="num">free</span><small>${s.loan ? "Less interest every month." : "Nothing owed."}</small></button>
    </div>`;
}
function adsHtml(s) {
  return `
    <p class="note">Billed monthly while it runs; switch off any time. Launching a paid campaign off-schedule takes ${ADS_AP} AP. You have ${s.ap}.</p>
    <div class="choice-list">
      ${MARKETING_TIERS.map((t) => {
    let on2 = s.marketingTier === t.id, needsAp = t.cost > 0 && !on2, blocked = needsAp && s.ap < ADS_AP;
    return `<button class="choice ${on2 ? "on" : ""}" type="button" data-tier="${t.id}" ${on2 || blocked ? "disabled" : ""}><b>${t.name}${on2 ? " \xB7 running" : ""}</b><span class="num">${t.cost ? money(t.cost * s.macro.cpi) + "/mo" : "free"}</span><small>${t.desc}${needsAp ? ` \xB7 ${ADS_AP} AP` : ""}</small></button>`;
  }).join("")}
    </div>`;
}
function menuHtml(s) {
  let m = currentMenu(s), now = priceOutlook(s, s.priceLevel), locked = s.priceMonth === s.month;
  return `<p class="note">${esc(m.note)} \xB7 ${PRICE_LEVELS.find((p) => p.id === s.priceLevel).name} pricing</p>
    <div class="menu-list">${m.lines.map((l) => `<div><span>${esc(l.name)}${l.isNew ? ' <span class="pill">new</span>' : ""}</span><span class="num">${formatPrice(l.price)}</span></div>`).join("")}</div>
    <h3 class="sec-h">What you charge</h3>
    <p class="note">${locked ? "The board has already been redone this month. The next change waits for the next one." : `Redoing the board costs ${PRICE_AP} AP and ${PRICE_ENERGY} energy, once a month. You have ${s.ap} AP.`} The numbers below are at today's reputation and today's street, before luck.</p>
    <div class="choice-list">
      ${PRICE_LEVELS.map((p) => {
      let on2 = s.priceLevel === p.id, o = priceOutlook(s, p.id), can = canSetPrice(s, p.id),
        d = Math.round(o.revenue - now.revenue);
      return `<button class="choice ${on2 ? "on" : ""}" type="button" data-price="${p.id}" ${can.ok ? "" : "disabled"}><b>${p.name}${on2 ? " \xB7 now" : ""}</b><span class="num">${formatPrice(o.ticket)}</span><small>~${Math.round(o.perDay)} a day \xB7 ~${money(o.revenue)} a month${on2 ? "" : ` \xB7 ${d === 0 ? "about the same" : signed(d) + " on the till"}`}${o.turnedAway > 1 ? ` \xB7 ${Math.round(o.turnedAway)} a day turned away` : ""}${on2 || can.ok ? "" : ` \xB7 ${can.why}`}</small></button>`;
    }).join("")}
    </div>`;
}
function endHtml(s, score, led, gained, daily) {
  let best = s.history.reduce((A, r) => r.profit > A ? r.profit : A, -1 / 0), keeps = carriedNow(led),
    next = CARRY.find((c2) => GRADE_ORDER.indexOf(c2.grade) === GRADE_ORDER.indexOf(led?.best ?? "D") + (led?.best ? 1 : 0));
  return `<div class="card">
    <span class="lbl">${s.bankrupt ? "Closed for good" : `${s.maxMonths} months in business`}</span>
    <div class="grade" aria-label="Grade ${score.grade}">${score.grade}</div>
    <h2>${s.bankrupt ? "Out of cash" : `Valued at ${money(score.valuation)}`}</h2>
    <p class="note">${esc(score.summary)}</p>
    <div class="figs">
      <div class="fig"><span class="lbl">Months run</span><b>${s.history.length}</b></div>
      <div class="fig"><span class="lbl">Best month</span><b>${isFinite(best) ? signed(best) : "\u2014"}</b></div>
      <div class="fig"><span class="lbl">Reputation</span><b>${Math.round(s.reputation)}</b></div>
    </div>
    ${gained?.length ? `<div class="keep new"><span class="lbl">You take this with you</span>${gained.map((c2) => `<p><b>${esc(c2.name)}.</b> ${esc(c2.blurb)}</p>`).join("")}</div>` : ""}
    ${keeps.length ? `<div class="keep"><span class="lbl">Your next shop opens with</span><ul>${keeps.map((c2) => `<li>${esc(c2.name)}</li>`).join("")}</ul>${next ? `<p class="note">Reach grade ${next.grade} for ${esc(next.name.toLowerCase())}.</p>` : ""}</div>` : next ? `<p class="note">Finish a run above grade D and you keep something for the next one.</p>` : ""}
    ${daily ? `<div class="keep${daily.first ? " new" : ""}"><span class="lbl">Today's city \xB7 ${dayLabel(s.daily)}</span>
      ${daily.first ? "" : `<p>Your first finish stands: grade ${daily.grade}. This one was practice.</p>`}
      <p id="endShare">${esc(dailyLine(s.daily, daily))}</p></div>` : ""}
    <div class="go-row" style="justify-content:center">
      ${daily ? '<button class="secondary" type="button" id="endCopy">Copy result</button>' : '<button class="secondary" type="button" id="endReplay">Play this city again</button>'}
      <button class="primary" type="button" id="endAgain">Start a new run</button>
    </div>
  </div>`;
}
var HAIR_NAMES = {
  short: "Short",
  curly: "Curly",
  bun: "Bun",
  long: "Long",
  cap: "Cap",
  bald: "Shaved",
  ponytail: "Ponytail"
};
// What rent eats out of a full month, if you ran at the capacity you can
// actually staff rather than at every body that walks past the window.
function rentLoad(biz, loc) {
  let perDay = Math.min(loc.footTrafficPerDay * biz.capture, biz.baseCapacityPerDay),
    ceiling = perDay * 30 * biz.baseTicket * localTicketMult(biz, loc);
  return ceiling > 0 ? Math.round(loc.rent * biz.rentMult) / ceiling : 1;
}
// The honest pitch for one business in one neighbourhood, shown before you commit.
function shelfLoad(biz) {
  return biz.cogsRate * biz.stockDays / 30;
}
function fitHtml(bizId, locId) {
  let biz = businessOf(bizId), loc = locationOf(locId);
  if (!biz || !loc) return "";
  let ticket = biz.baseTicket * localTicketMult(biz, loc),
    rent = Math.round(loc.rent * biz.rentMult),
    months = rampMonthsFor(biz, loc),
    load = rentLoad(biz, loc),
    loadPct = Math.round(load * 100),
    shelf = shelfLoad(biz),
    shelfCash = Math.round(Math.min(loc.footTrafficPerDay * biz.capture, biz.baseCapacityPerDay) * 30 * biz.baseTicket * localTicketMult(biz, loc) * shelf),
    shelfLine = shelf < 0.05 ? "You barely carry stock, so your cash stays your own." : shelf < 0.2 ? "A normal slice of your cash sits in stock." : "Most of a month's takings sit on the shelf as goods. Selling more means buying more first.",
    vsBase = ticket / biz.baseTicket - 1,
    vsPct = Math.round(Math.abs(vsBase) * 100),
    ticketNote = vsPct < 4 ? "going rate" : vsBase > 0 ? `${vsPct}% over` : `${vsPct}% under`,
    pace = months <= 5 ? "Fast" : months <= 11 ? "Steady" : "Slow",
    rentLine = loadPct < 15 ? "Rent is light against what you can take." : loadPct <= 20 ? "Rent is real, but the numbers work if the crowd shows up." : "Rent will bury you if the crowd does not show up.";
  return `<div class="fit">
    <span class="lbl">The bet you are making</span>
    <dl class="fit-rows">
      <div><dt>Ticket here</dt><dd>$${ticket.toFixed(2)} \xB7 ${ticketNote}</dd></div>
      <div><dt>Rent</dt><dd>${money(rent)}/mo</dd></div>
      <div><dt>Rent eats</dt><dd>${loadPct}% of a month</dd></div>
      <div><dt>Regulars</dt><dd>${pace}, ~${months} mo</dd></div>
      <div><dt>Cash in stock</dt><dd>${money(shelfCash)}</dd></div>
    </dl>
    <p class="note">${rentLine} ${shelfLine}</p>
  </div>`;
}
// One decision at a time. The old screen stacked five of them in a single
// scroll, which put the start button three screens below the fold on a phone.
var SETUP_STEPS = [
  { id: "biz", title: "What are you opening?", lead: "Each trade earns, spends and ties up cash differently." },
  { id: "loc", title: "Where are you opening it?", lead: "The same shop is a different business on a different street." },
  { id: "len", title: "How long have you got?", lead: "You can stop any time. The run is saved where you left it." },
  { id: "you", title: "Who is behind the counter?", lead: "This is you, and the name over the door." }
];
var setupStep = 0;
function setupCrumbs(sel2) {
  let done = [];
  if (dailyMode) {
    let d = dailyOf();
    return `<div class="wiz-crumbs"><span class="crumb">${esc(businessOf(d.business).name)}</span><span class="crumb">${esc(locationOf(d.location).name)}</span><span class="crumb">6 months</span></div>`;
  }
  setupStep > 0 && done.push(businessOf(sel2.business).name);
  setupStep > 1 && done.push(locationOf(sel2.location).name);
  setupStep > 2 && done.push(runLengthOf(sel2.length).name);
  return done.length ? `<div class="wiz-crumbs">${done.map((d) => `<span class="crumb">${esc(d)}</span>`).join("")}</div>` : "";
}
// A single choice reads as a list: one line per option, a radio mark, and only
// the option you picked opens up to show its detail. Nothing is picked for you,
// so the first move on every step is obvious.
var wizPicked = {}, firstSentence = (t) => t.split(/(?<=\.)\s/)[0], restSentences = (t) => t.split(/(?<=\.)\s/).slice(1).join(" ");
function choiceList(attr, items, cur, picked) {
  return `<div class="choices" role="radiogroup">${items.map((it) => {
    let on = picked && cur === it.id;
    return `<div class="choice-wrap${on ? " on" : ""}">
      <button class="choice" type="button" role="radio" aria-checked="${on}" data-${attr}="${it.id}">
        ${it.icon ? `<span class="choice-icon" aria-hidden="true">${it.icon}</span>` : ""}
        <span class="choice-main"><b>${esc(it.name)}</b><small>${esc(it.line)}</small></span>
        <span class="choice-tick" aria-hidden="true"></span>
      </button>
      ${on && it.more ? `<div class="choice-detail${it.icon ? " indent" : ""}">${it.more}</div>` : ""}
    </div>`;
  }).join("")}</div>`;
}
function setupHtml(sel2, hasSave, portraits2, presets, pal) {
  let same = (a, b) => a.skin === b.skin && a.hair === b.hair && a.hairColor === b.hairColor && a.clothes === b.clothes,
    sw = (attr, colors, cur, label) => `<div class="swatches" role="group" aria-label="${label}">${colors.map((c2) => `<button type="button" class="sw" data-${attr}="${c2}" style="--c:${c2}" aria-pressed="${c2 === cur}" aria-label="${label} ${c2}"></button>`).join("")}</div>`,
    step = SETUP_STEPS[setupStep],
    last = setupStep === SETUP_STEPS.length - 1,
    body = "";
  if (step.id === "biz")
    body = choiceList("biz", BUSINESSES.map((b) => ({
      id: b.id, icon: b.emoji, name: b.name, line: firstSentence(b.tagline),
      more: `${restSentences(b.tagline) ? `<p>${esc(restSentences(b.tagline))}</p>` : ""}<p class="facts">About $${b.baseTicket.toFixed(2)} a sale \xB7 ${Math.round(b.cogsRate * 100)}% of each sale buys stock</p>`
    })), sel2.business, wizPicked.biz);
  else if (step.id === "loc")
    body = choiceList("loc", LOCATIONS.map((l) => ({
      id: l.id, name: l.name, line: restSentences(l.blurb) || l.blurb, more: fitHtml(sel2.business, l.id)
    })), sel2.location, wizPicked.loc);
  else if (step.id === "len")
    body = choiceList("len", RUN_LENGTHS.map((r) => ({
      id: r.id, name: r.name, line: `${r.months} months \xB7 ${runHours(r)}`, more: `<p>${esc(r.blurb)}</p>`
    })), sel2.length, wizPicked.len);
  else
    body = `<label class="field"><span class="lbl">Your name</span><input id="ownerName" maxlength="16" value="${esc(sel2.name)}" autocomplete="off" placeholder="Type your name" aria-describedby="nameHint"></label>
      <span class="note" id="nameHint">It goes on the sign over your door.</span>
      <span class="lbl look-lbl">Your look</span>
      <div class="faces">${presets.map((p, i) => `<button type="button" class="face" data-preset="${i}" aria-pressed="${same(p, sel2.look)}" aria-label="Look ${i + 1}">${portraits2[i] ? `<img src="${portraits2[i]}" alt="">` : ""}</button>`).join("")}</div>
      ${tuneOpen ? `<div class="tune">
        <span class="lbl">Skin</span>${sw("skin", pal.skins, sel2.look.skin, "Skin tone")}
        <span class="lbl">Hair</span><div class="pillrow">${pal.styles.map((h) => `<button type="button" class="chip" data-hair="${h}" aria-pressed="${sel2.look.hair === h}">${HAIR_NAMES[h] ?? h}</button>`).join("")}</div>
        <span class="lbl">Hair color</span>${sw("haircolor", pal.hairs, sel2.look.hairColor, "Hair color")}
        <span class="lbl">Outfit</span>${sw("outfit", pal.outfits, sel2.look.clothes, "Outfit")}
      </div>` : '<button class="linkish" type="button" id="tuneOpen">Adjust skin, hair and outfit</button>'}
      ${carriedNow().length && !dailyMode ? `<div class="keep"><span class="lbl">You bring with you</span><ul>${carriedNow().map((c2) => `<li>${esc(c2.name)} \u2014 ${esc(c2.blurb.toLowerCase())}</li>`).join("")}</ul></div>` : ""}
      ${dailyMode || freeSlot() ? "" : '<span class="note">Three runs are saved. Delete one from Manage runs to start another.</span>'}`;
  return `<div class="inner wiz">
    <header class="wiz-top">
      <h1>Biz<em>Sim</em> 3D</h1>
    </header>
    <div class="wiz-body">
      <div class="wiz-head">
        <span class="lbl">${dailyMode ? "Today's city" : `Step ${setupStep + 1} of ${SETUP_STEPS.length}`}</span>
        <h2>${step.title}</h2>
        <p>${step.lead}</p>
      </div>
      ${setupCrumbs(sel2)}
      ${body}
    </div>
    <footer class="wiz-foot">
      <button class="secondary" type="button" id="wizBack">Back</button>
      ${last ? `<button class="primary" type="button" id="startRun">${dailyMode ? "Open today's city" : "Open the doors"}</button>` : `<button class="primary" type="button" id="wizNext"${wizPicked[step.id] ? "" : " disabled"}>Next</button>`}
    </footer>
  </div>`;
}
var lastHeldKind = "";
// What each rival stance looks like from your side of the street.
var RIVAL_LOOKS = {
  discount: { signBg: "#b8352c", signInk: "#ffe8a3", awning: "#d8b43a" },
  quality: { signBg: "#1f3a2e", signInk: "#e8ddc4", awning: "#2f4f3e" },
  copycat: { signBg: "#2f3540", signInk: "#dbe4ef", awning: "#5a6474" }
};
var mapOpen = false;
function openMap(places, onTravel) {
  let el = $("map");
  return el.innerHTML = `<div class="map-card" role="dialog" aria-modal="true" aria-label="Map">
    <header><h2>The neighbourhood</h2><button class="x" type="button" id="mapX">Close</button></header>
    <div class="map-body">
      <div class="map-canvas"><canvas></canvas></div>
      <aside class="map-side">
        <h3 class="sec-h">Legend</h3>
        <ul class="legend">
          <li><span class="lg you"></span>You</li>
          <li><span class="lg need">!</span>Needs a decision from you</li>
          <li><span class="lg close">$</span>Priya \xB7 close the month</li>
          <li><span class="lg place"></span>Place you can travel to</li>
          <li><span class="lg shop"></span>Your shop</li>
          <li><span class="lg road"></span>Street</li>
          <li><span class="lg bldg"></span>Building</li>
          <li><span class="lg park"></span>Park</li>
        </ul>
        <h3 class="sec-h">Travel to</h3>
        <div class="travel">${places.map((p) => `<button type="button" class="secondary" data-go="${p.id}">${esc(p.name)}${p.away ? `<small>${esc(p.away)}</small>` : ""}</button>`).join("")}</div>
        <p class="note">Tap a place on the map or in the list to go straight there.</p>
      </aside>
    </div>
  </div>`, el.hidden = false, mapOpen = true, $("mapX").addEventListener("click", closeMap), el.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => onTravel(b.dataset.go))), el.addEventListener("click", (e) => {
    e.target === el && closeMap();
  }), el;
}
function closeMap() {
  let el = $("map");
  el && (el.hidden = true, el.innerHTML = "", mapOpen = false, resumeIfIdle());
}
var yl = "AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA0Ztb292AAAAbG12aGQAAAAA50DQsudA0LIAAKxEAAAUAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAB2HRyYWsAAABcdGtoZAAAAAfnQNCy50DQsgAAAAEAAAAAAAAUAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAXRtZGlhAAAAIG1kaGQAAAAA50DQsudA0LIAAKxEAAAUAAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABKm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAAA7nN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAACsRAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAAAAAAu4AFgICAAhIIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAAAUAAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAFAAAAAQAAAChzdHN6AAAAAAAAAAAAAAAFAAAABAAAAG0AAABJAAAAIQAAACEAAAAUc3RjbwAAAAAAAAABAAAQAAAAAPp1ZHRhAAAA8m1ldGEAAAAAAAAAImhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAAAMRpbHN0AAAAvC0tLS0AAAAcbWVhbgAAAABjb20uYXBwbGUuaVR1bmVzAAAAFG5hbWUAAAAAaVR1blNNUEIAAACEZGF0YQAAAAEAAAAAIDAwMDAwMDAwIDAwMDAwODQwIDAwMDAwMzIzIDAwMDAwMDAwMDAwMDA4OUQgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAAAAyWZnJlZQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEEbWRhdADQQAcA+JnMPbUQmDtAyoJ6/b8fzVW//b8/9/rrRDqQL49aBQ8P68DCIf/XgYSAPETEJRGkKOOIZK3alYs7wcaa0SV8vl8uKqgK8om6mdNwdQeBZFkahxgmAw2E479DVE5u+l/F/iXOPPzSCDYZeL+AAQrUKEyKGIQIQQOIgGIwM1/fjafl27nH+f+Uy1vFmPR8CxznsLvhg7g2PmZmYABFY2Wu/icNHKjQQXhe+gKuwQdggRUAEtYT4AEKFAlMIONZjMzed/K5VZbRSI4RRRRRRRRRCkvH8/zfHADsFADIShEENmGFysiYU4eEQD0002nF0bZrbQR+irU9HA==", xl = "AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA4Jtb292AAAAbG12aGQAAAAA50DQsudA0LIAAKxEAABQAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACFHRyYWsAAABcdGtoZAAAAAfnQNCy50DQsgAAAAEAAAAAAABQAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAbBtZGlhAAAAIG1kaGQAAAAA50DQsudA0LIAAKxEAABQAAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABZm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABKnN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAACsRAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAAAAAAu4AFgICAAhIIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAABQAAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAUAAAAAQAAAGRzdHN6AAAAAAAAAAAAAAAUAAAABAAAAIIAAAA3AAAAHwAAACkAAAB6AAAAKwAAACwAAAApAAAAKQAAAC4AAAArAAAAKwAAADUAAAAtAAAAKwAAAD0AAAAyAAAAOQAAAA0AAAAUc3RjbwAAAAAAAAABAAAQAAAAAPp1ZHRhAAAA8m1ldGEAAAAAAAAAImhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAAAMRpbHN0AAAAvC0tLS0AAAAcbWVhbgAAAABjb20uYXBwbGUuaVR1bmVzAAAAFG5hbWUAAAAAaVR1blNNUEIAAACEZGF0YQAAAAEAAAAAIDAwMDAwMDAwIDAwMDAwODQwIDAwMDAwMkQ4IDAwMDAwMDAwMDAwMDQ0RTggMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAAAAxaZnJlZQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP2bWRhdADQQAcA/pnEPbpUFcCEwNp0ERiXn/j7/6/j9eOH/x1/4/f/24n/4P/p+v/6dWQ58C8HgIedYKElLypDrfi7ACxGToJCtbcBrweeee+j0DGBE3ZSOQl8sfAC+XvPPPPJeeYKvSuabCUQerSZM9sQv7Gv1AYc4MDGwYGBgYGBgYGBgYGBggOAARb0GXQjCBIEFGGR29PX2fXgGzMgPhhhhINNOPm8zMD4fwZYyNlMrflb191HCElS2Xrf9ZCE3AD6NA2WEDOEKHQ9VmZ/r/rAa2trff0gADcOSZf2yOABADQQ4FkIFcQNEIGeS3f/+jrP//wcJCQnXOubp/b+KC/X+FkIXYVDgAEYNC0OewuawggjAN/tLVz9vnPfn+ri8Meev/zaMBQ/DKp/P1AHBQ0OH9R/Roc12Fp/NbsgdLyAEf+nCBW/3X2SjX08SAANX2EAACt/PRAYsuvp4LAzpR+z/IqI5Lx3FOp6hH7vnxv/Uj1dVx48aOruZ1RbekPAIHUOAQI0COBZIA3CAnCEXRMz/+q8c/jkDK19MvruaX7l4ABu8UPJ+bAr8bgA4AD6NAWSQBuEBSEInDh63s/v/0dvbAR1/28cwDH+l44CvcvQQ4305F+38EHAAPQ0BZJAG4QE4Qi0G8cv+n/DHWA30/nvoAPgtYA836jDj/KkY/m9uDgA+DQI4FkgDcICkIRXYf/53LrYAb3bjeaf9X3EBv/U/Kw7H9CBXpmkDgD2NAkASR2EByEBOEInEHr/+w3XXIBfLjs5dyGj+sfEgOf0qrgHI+uwMvleYHAA9DQFlhcYDcICkIRLDllft/d77+qBvtG4AC1//QwBfxfbl3X58jf+q8UHAPY0BZYXGA5CAnCETUKdn9v7PFffsCM8oAAvqKiAr4H4Utf9y0hHe+3IcAD6NAWWGRgNwgKQgoQgY4hkdv2/TvffxX/7gLsF+YBguCM2UA535Drpdz8QN39u4wKdlF0eAPQ0BZYZGA5CAnCES4HhXv/Su9/HINHBeIAGqsxahAcr+e5ho/vuiJ/T9jAcAOw0AIRAJYXGAnEApCEQ/+r3z4YJODz4O3ARxuAr334MAV7ru8Rq/43VBwD0NAWWGRgKRAJwgcSAYcAc+/7eKezn/yWA/bAZvsAx3ZONBgG/8f/XdgFeG/vWkH8HspALgAgvMIdQwOAA9jQFlhcVhAbhAUhCJqEGevnk1gHfgv47UVDTtam6xgD0t0m5RVQ7n7LSHK/8ruUhwADyFAWUQBKUIlgIcjAuVW00kR+CyVux/HJ70UTG1BnDHgkvVa8T8qpcVlivh1f/PaAAgrPu/+cg4AEyFAPpXKqJhTgAB9w=", kl = "AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA6ptb292AAAAbG12aGQAAAAA50DQsudA0LIAAKxEAABoAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACPHRyYWsAAABcdGtoZAAAAAfnQNCy50DQsgAAAAEAAAAAAABoAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAdhtZGlhAAAAIG1kaGQAAAAA50DQsudA0LIAAKxEAABoAAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABjm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABUnN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAACsRAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAK0AAAu4AFgICAAhIIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAABoAAAQAAAAAKHN0c2MAAAAAAAAAAgAAAAEAAAAWAAAAAQAAAAIAAAAEAAAAAQAAAHxzdHN6AAAAAAAAAAAAAAAaAAAABAAAAM0AAABBAAAAKAAAACAAAABwAAAAMwAAACYAAAAuAAAAYwAAACoAAAAmAAAAWwAAAIsAAAAhAAAAKQAAAC4AAAAoAAAANgAAACYAAAAkAAAAJgAAACIAAAAgAAAAEAAAACEAAAAYc3RjbwAAAAAAAAACAAAQAAAAFTAAAAD6dWR0YQAAAPJtZXRhAAAAAAAAACJoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAADEaWxzdAAAALwtLS0tAAAAHG1lYW4AAAAAY29tLmFwcGxlLmlUdW5lcwAAABRuYW1lAAAAAGlUdW5TTVBCAAAAhGRhdGEAAAABAAAAACAwMDAwMDAwMCAwMDAwMDg0MCAwMDAwMDEwMSAwMDAwMDAwMDAwMDA1RUJGIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwAAAMMmZyZWUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWrbWRhdADQAAcBCBQuSHEQNfvxxfy/G8UzlrvmTNGFyrtTzIAAAF8Zw8nYnE72CIUO0EPEvFifl34EE/InVyf1G+6ZD82n97sj+Lv85RP/DQf6msn/rz/8lyS/gj/lrIf65/+QAT/jifwRyWu4oT+IfpMh6T+GJHwF24n4f4wTsYwlZ1pDqHKidfkRLZqIw5xAW2mWITpyiBI353Kg7rZZwqADAIx2fRlUL5Lq/1xvqnZcIVRm+rNCMtoPh/xKf7xGkRuBvqEPED7EbkVmD9Qe+drDOznAARw0ILYzOBBGBBCAhCAhCBzfh42eevY+viKFym2quSTQ6JNIS8nkTHJ926CyCcGdVxw/C8oJEF2QnOQSRTABm4ABDDQk4MEoDEICEIJceH9f+H/++bMAyxAvxP5JsW4Rl+wCS7QRAIhwAQY0JODRIEHHvX9f9X//wAzwAcj9d2WSSjLktLbNKvABBDQtSIYRFAYiAQhAQhAj7/29/48b10fiPrqddN2MSlysuUTDwD/AXV3+StcMSwlb8ay18UHEZeBQVhpP+BLhaTWC72aH/Mt3eVQY2JOR/I0XLXgyVTytFhDjF6zuun5FPUOhTgqIW0BdK4TXAAi4AQw0BLZAYJgOIQKZ78/1953//tDKHu9fpGXYz/LgHgoob5aufSu9OEkESRevtzl1S4HAAQY0BLZAYIgMIQU0+ft+np6//3th/L+QMxaiPWFQZSwlYsiSA4ABDjQEtkBhDBIiArrnvP6es7//3nMD89ukj81mIf3/PwwFge+FWWcR/IVkAAmcAQg0LUYgMSAEIQEIQEIgI1P2/bP2mXfX/36WSowuVkCCegACAenm2uMYyxxLw4bBgNQ+anAOdYnMp31Gv+tbRizT/o3MpHHvixeJttawo08OJIcADoStCNe1oUnf6XKFQFF3AQw0ELZQmJQM4Z9vt+b+fH/+4A4SEhLocsvkTc1ngNgNWFIAAACQkAFXAQA0FLRQcIQe114/Pr1+e8///Auur7ddYd1LzEW3/1hvNPcSbhwA+DQAMGsZiBBEAQpAq/Hz8/Lx8vv/+67Rl8guVHQSiONcaHHpxgAV2Qw69tRyhJxMdlnx7sTxDEHJBdxjoJnTz+jrl8EsGBj7+IVMvLJWeKHqAESQAAVCokjwAQg0LKQrMxiKKAGIQI+t9/bx7vyv6j61fVvZZAMW8mJSDi8fTdJNuElc9ig42yj2M8rLuTa3H5rH5crDpYVVZDGYec/TXM8oh0pgadplTP2m+ueQMPvs1Rh99lUduswQrmM64jm4OoZ+A6V10WMirXTG1V9Kng++jQLnLiRZh93OEi9NPzzKM6IQ4AEANAT2UOOseN/179dvAevZsMS/45H5THBgAZwTERQDgAD2NAT2UGiIGlq8f9p8vHf//6Ah7iV88qIcNtVb5ABp6/9rwBAF5MzgAPo0BPZQaIQQIgIu28/13+Zz8///Zga/X8AY7RPfeunQBn5TIhgAMIlS+9ABZwD0NAUWQGEEHmm9/x6z7Z6///g/j7dp5IVaTdprwAq5OuToAWDYzcAA/jQNFkBYkAoiAzXR85z/Hvnf//lu8sHB9G6MBonso8AIu7vQxwCFXXMpUAgXoATnPnemo4AA+jQFFkCIiBJfDfdf2958//wgIx9PUZ+etAACOTz+dJgAuAMo4AD0NAUWQICEFks9V+ef28f/vA2bPUKPTPVKqAC3LvlcAIlTgAD0NAVWIHCICCIDJBnP2z9PH/5qAwFzzABlKQt1igCcgHEAuAo4APY0BVYgSQgi0g5c/8P/UC06YwABr+ScKQiwSOtLPOePgADyNAVWIDCIKDQzN/n9P/UBlz91gAhOVYu0CgCdK5DgAP4UAVYg4+QASLGP6WNQDgDsFADkOxEINDXNFvImQx8AFDDlFg3DfnP/Kq2wrRFCOA==", Il = "AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA6Jtb292AAAAbG12aGQAAAAA50DQsudA0LIAAKxEAABgAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACNHRyYWsAAABcdGtoZAAAAAfnQNCy50DQsgAAAAEAAAAAAABgAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAdBtZGlhAAAAIG1kaGQAAAAA50DQsudA0LIAAKxEAABgAAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABhm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABSnN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAACsRAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAH2AAAu4AFgICAAhIIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAABgAAAQAAAAAKHN0c2MAAAAAAAAAAgAAAAEAAAAWAAAAAQAAAAIAAAACAAAAAQAAAHRzdHN6AAAAAAAAAAAAAAAYAAAABAAAAK4AAABJAAAANwAAADwAAAAuAAAAOQAAADMAAAA0AAAAJQAAACwAAAAtAAAAMgAAADAAAAArAAAALAAAACoAAAAzAAAAMQAAAC4AAABBAAAAPAAAAC4AAAAQAAAAGHN0Y28AAAAAAAAAAgAAEAAAABSsAAAA+nVkdGEAAADybWV0YQAAAAAAAAAiaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAAxGlsc3QAAAC8LS0tLQAAABxtZWFuAAAAAGNvbS5hcHBsZS5pVHVuZXMAAAAUbmFtZQAAAABpVHVuU01QQgAAAIRkYXRhAAAAAQAAAAAgMDAwMDAwMDAgMDAwMDA4NDAgMDAwMDAxOUUgMDAwMDAwMDAwMDAwNTYyMiAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMAAADDpmcmVlAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATybWRhdADQAAcBBBQuNCIYSfzzx9YzuJvbTM2tbx6wvhERO5DJ8X9Fk/7r/+GuJ/3Gv5X5P9ZP8w4n/cv/u6k/8Uj+uAh+AH6mE/2A/xVSXcPxlk+BfZwl7w9SEe7ewCXqnPkeOcJJ9byxGEMnaoE1gJgaTmw/6BOPQnyCTPYJEj3TPJPcRAWxjVKGWg5Jj5sNx7sDT8sa9802bz9xTurlS4t4oMZkKxwF1hLq2VS2fKKK4CeeaLgBQDQsbJRQJEIIUTrX1dyPi+kGbXKSXh8Y0YALnbxSVcLX9nd3d+3Dtw8mHkwwwwwwwd2WTRrUoKCkwUFNVhprBnPMEUzm7gXcAVQ0LICUQJgGIQSY//4GgwwgAumkm1MTNAqVOOcqBKwnmpwra+A1PMu7FhHqijFWwAIhZ3uTcAFUNCyAlDioFOu5///sAZMAAT1lS6E/xVgspBgYGLLBjt0lwNtwJEbxRir+DBM9jbsHFfIASLALWERfgAFONCyAgWg9mP//hARgAnsqceqP4sP57/bfFT27/ape99+lgoupVfl7Y0BAjv4BSjQoYJRIDEIDEICEICEIFPX/+80wZkwRMfhFfIrrTISEhKUqJCRJVLa0RwwhwyyfBhZQqAuTiA4BPjQsgIJQJEQHc8z//xoIc0DLvjEbImUhpQLNRR0UGNQvdh5NwGN0fQ26gAKFLKNwEuABSDQsYIJgIEIIK//9rgUNgzkGS++qnCP8vl8svymifyxTehcbquMiBWqZiRV0VT1AnVQ4AUg0LGCRMBhCBhCCEf/+1WbwGQjUUcS8p9XtEc7c6RvSqdEAHAFINCxgdCCoIKr//zpCGVQDI4h3iG0l4SVCQkS0E1LTa9c4647IRZQkATHAATw0LGCBGBBUDDP/40xBhYeq4DIRIkSeBqpv/FgzXcJCL6YblgJABruySjfgAUQ0LGBiYJASIQKk//W2gUbLwFw62LpJBSooiEWUnIou5ETZbzkB3hhsQgAuBga4gOABODQsYFQwnAwhAQhBLb/93CGGRewNk0Fh1Mp/FpUoS1NM5Q9gWiuKgrzjeQiE5DgBODQsY0AghBiH0/D+eDA3QYEOWJPb608gCH47scMWq8koV1fcEAAoKhY4ATg0LGLwGIQQIgQh+78P3YAxgeuD1qz3o4A8n9itVZwfnBnetWIgFJTAS4ABKjQsYtAokB4fy/mwGVSCl8GAQgGoJLyA9vt/n5fQ68dQxZlCS4BWRbgBMjQsYvAYlAQhBafD6f5FAZRnGwo7ZWSFhWAb+eD7sXoU7fmQQvROhtAXAVj6PllkDa4BLDQsZRBghA7qfh/MANltiEfC2JMmi4AIOd367e6qs3T5vI6TLAQFiMNMckGuS1+AASQULEhxYCBCCnXt11ZBYoOxtbnojNLsEBCQkqVhwJHfFOFqRulpsTaDvWAEnAEeFCxMYkgMjAMQgpx8db1eixtIDkaW8al0zi/nHtxdnZ2rbLxm2ZVcVUoBABRFSwYjkIQYPMUCwML+koclFQHAARoULIwxWBCEByCIQO/meQgGCMDFwexauXnSmaU2FNbO3Pe/97HP759931CSFiAJNi7lXyaWFhJT3sLHAQQULIrAw8+yhms50Fyq2iUiSVf/tflWhrWFtA3pudS39HHt1mblWbITZSKRwAEMFARB872XKqNiPg8Q82c=", tr = { tap: yl, cash: xl, good: kl, bad: Il }, Ar = "bizsim3d.sound", composer = null, Qa = {}, ba = (() => {
  try {
    return localStorage.getItem(Ar) !== "off";
  } catch {
    return true;
  }
})();
function zl(e) {
  let t = atob(e), o = new Uint8Array(t.length);
  for (let A = 0; A < t.length; A++) o[A] = t.charCodeAt(A);
  return o.buffer;
}
// The clips are AAC in an m4a container, not WAV: decodeAudioData reads the
// container either way, and it is a seventh of the bytes over the wire.
function or() {
  if (composer) {
    composer.state === "suspended" && composer.resume().catch(() => {
    });
    return;
  }
  try {
    let e = window.AudioContext || window.webkitAudioContext;
    if (!e) return;
    composer = new e();
    for (let t of Object.keys(tr)) composer.decodeAudioData(zl(tr[t])).then((o) => {
      Qa[t] = o;
    }).catch(() => {
    });
  } catch {
    composer = null;
  }
}
function sfx(e, t = 0.55) {
  if (!ba || !composer) return;
  let o = Qa[e];
  if (o) try {
    let A = composer.createBufferSource();
    A.buffer = o;
    let a = composer.createGain();
    a.gain.value = t, A.connect(a).connect(composer.destination), A.start();
  } catch {
  }
}
function ar() {
  return ba;
}
function Hl() {
  return Object.keys(Qa).length;
}
function Fl(e) {
  ba = e;
  try {
    localStorage.setItem(Ar, e ? "on" : "off");
  } catch {
  }
}
var CARRY = [
  { id: "name", grade: "D", name: "A name in the trade", blurb: "People have heard of you. You open on 55 reputation instead of 50." },
  { id: "float", grade: "C", name: "An opening float", blurb: "Two and a half thousand of your own money, kept back from last time." },
  { id: "contact", grade: "B", name: "A friend in supply", blurb: "Tony owes you one. Your first two months come in 8% under market." },
  { id: "second", grade: "A", name: "Someone to open up", blurb: "A manager you trust walks in with you on day one." },
  { id: "stamina", grade: "S", name: "The long game", blurb: "You have done this before. You start on 3 AP and can bank four more than most." }
];
var GRADE_ORDER = ["D", "C", "B", "A", "S"];
var LEDGER_KEY = "bizsim3d.ledger.v1";
function readLedger() {
  try {
    let raw = JSON.parse(store.get(LEDGER_KEY) || "{}");
    return { best: raw.best ?? null, runs: raw.runs ?? 0 };
  } catch {
    return { best: null, runs: 0 };
  }
}
// Bankruptcy still counts as a finished run, but it carries nothing.
function recordRun(grade, bankrupt) {
  let led = readLedger(), best = bankrupt ? led.best : GRADE_ORDER.indexOf(grade) > GRADE_ORDER.indexOf(led.best ?? "") ? grade : led.best;
  return led = { best: best ?? led.best, runs: led.runs + 1 }, store.set(LEDGER_KEY, JSON.stringify(led)), me() && syncProgress().catch(() => {
  }), led;
}
var carriedNow = (led = readLedger()) => led.best ? CARRY.filter((c2) => GRADE_ORDER.indexOf(c2.grade) <= GRADE_ORDER.indexOf(led.best)) : [];
var $2 = $, SAVE_KEY = "bizsim3d.save.v1", DAILY_SAVE_KEY = "bizsim3d.save.daily", DAILY_RESULTS_KEY = "bizsim3d.daily.v1", PREF_KEY = "bizsim3d.setup.v2", GFX_KEY = "bizsim3d.gfx", WALK = 2.2, RUN = 4.8;
window.__bizsimBooted = true;
var failBoot = (msg) => window.__bizsimFail?.(msg), canvas2 = $2("view");
function makeRenderer() {
  try {
    return new THREE7.WebGLRenderer({ canvas: canvas2, antialias: true, powerPreference: "high-performance" });
  } catch (e) {
    throw failBoot("Your browser couldn\u2019t start 3D graphics. Try another browser, or turn on hardware acceleration in your browser settings."), e;
  }
}
var renderer = makeRenderer(), zo = {
  last: 0,
  lastWork: 0,
  acc: 0,
  n: 0,
  work: 0,
  t0: 0,
  max: 1,
  min: 0.75,
  minT: 0,
  ceil: 9,
  ceilT: 0,
  up: 0,
  cool: 0,
  pending: null
};
function Ho(e) {
  renderer.setPixelRatio(e), Ee && Ee.setPixelRatio(e), resize();
}
function rr(e) {
  let t = zo;
  if (t.last) {
    let r = e - t.last;
    r > 0 && r < 250 && (t.acc += r, t.work += t.lastWork, t.n++);
  }
  if (t.last = e, t.n < 30 || t.acc < 750) return;
  let o = 1e3 * t.n / t.acc, A = t.work / t.acc;
  if (t.acc = t.work = t.n = 0, mode !== "play" || document.hidden || !Qe.done) return;
  let a = renderer.getPixelRatio();
  if (t.ceil < 9 && e - t.ceilT > 45e3 && (t.ceil = 9), t.min > 0.75 && e - t.minT > 6e4 && (t.min = 0.75), t.pending) {
    let r = t.pending;
    if (t.pending = null, r.dir < 0 && o < r.fps * 1.06) {
      Ho(r.pr), t.min = r.pr, t.minT = e, t.cool = 8;
      return;
    }
    if (r.dir > 0 && o < 50) {
      Ho(r.pr), t.ceil = r.pr, t.ceilT = e, t.cool = 8;
      return;
    }
  }
  if (t.cool > 0 && t.cool--, o < 48 && A < 0.8 && a > t.min + 0.01) {
    let r = Math.max(t.min, Math.round(a * 0.82 * 100) / 100);
    t.pending = { dir: -1, pr: a, fps: o }, Ho(r), t.up = 0, t.cool = Math.max(t.cool, 3);
    return;
  }
  let s = Math.min(t.max, t.ceil);
  o >= 57 && a < s - 0.01 && t.cool <= 0 ? ++t.up >= 4 && (t.pending = { dir: 1, pr: a, fps: o }, Ho(Math.min(s, Math.round(a * 1.12 * 100) / 100)), t.up = 0, t.cool = 3) : t.up = 0;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6)), zo.max = renderer.getPixelRatio(), renderer.shadowMap.enabled = true, renderer.shadowMap.type = THREE7.PCFSoftShadowMap, renderer.toneMapping = THREE7.AgXToneMapping, renderer.toneMappingExposure = 1.55;
var camera = new THREE7.PerspectiveCamera(42, 1, 0.1, 900), touchy = window.matchMedia("(pointer: coarse)").matches, gfx = (() => {
  try {
    let v = localStorage.getItem(GFX_KEY);
    if (v === "high" || v === "fast") return v;
  } catch {
  }
  return !touchy && window.innerWidth >= 900 ? "high" : "fast";
})(), Ee = null, nr = null, gtao = null;
function buildComposer() {
  if (Ee) {
    for (let p of Ee.passes) p.dispose?.();
    Ee.dispose();
  }
  if (Ee = null, gtao = null, gfx !== "high" || !world) return;
  let w = canvas2.clientWidth || window.innerWidth, h = canvas2.clientHeight || window.innerHeight, pr = renderer.getPixelRatio(), rt2 = new THREE7.WebGLRenderTarget(w * pr, h * pr, { type: THREE7.HalfFloatType, samples: 4 });
  Ee = new EffectComposer(renderer, rt2), nr = new RenderPass(world.scene, camera), Ee.addPass(nr), gtao = new GTAOPass(world.scene, camera, w * pr, h * pr), gtao.output = GTAOPass.OUTPUT.Default, gtao.blendIntensity = 0.9, gtao.updateGtaoMaterial({
    radius: 0.55,
    distanceExponent: 1.6,
    thickness: 1.2,
    scale: 1,
    samples: 12,
    distanceFallOff: 1
  }), gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  let g = gtao;
  g.setSize = (sw, sh) => GTAOPass.prototype.setSize.call(g, Math.max(1, sw * 0.5), Math.max(1, sh * 0.5)), g.setSize(w * pr, h * pr), Ee.addPass(gtao), Ee.addPass(new UnrealBloomPass(new THREE7.Vector2(w, h), 0.22, 0.45, 0.92)), Ee.addPass(new OutputPass()), Ee.setPixelRatio(pr), Ee.setSize(w, h);
}
// The play camera: the original angle (about 36 degrees up, 13 m back), always centred on the player.
// pitch is in radians above the horizon (1.57 would be straight down); dist is metres from the player.
// A run STARTS at exactly this framing, so there is no swing in from the setup screen's low side angle.
var PLAY_VIEW = { pitch: 0.62, dist: 13, yaw: 0.25 };
var cam = {
  yaw: 0.28,
  pitch: PLAY_VIEW.pitch,
  dist: PLAY_VIEW.dist,
  target: new THREE7.Vector3(0, 1, 1),
  focus: null,
  focusDist: 0,
  orbit: false
}, view = "third", fpYaw = Math.PI, fpPitch = 0;
function resize() {
  let w = canvas2.clientWidth || window.innerWidth, h = canvas2.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false), camera.aspect = w / Math.max(1, h), camera.fov = view === "first" ? 72 : camera.aspect < 0.8 ? 54 : 42, camera.near = view === "first" ? 0.05 : 0.1, camera.updateProjectionMatrix(), Ee?.setSize(w, h);
}
window.addEventListener("resize", resize);
// The one event a playtest really needs: where they put it down.
window.addEventListener("pagehide", () => {
  state && !state.gameOver && track("leave", {
    month: state.month, months: state.maxMonths, length: state.runLength,
    business: state.business, location: state.location,
    cash: Math.round(state.cash), playMs: playedMs(state)
  });
});
var world = null, state = null, mode = "setup", player = null, people = [], tod = 0, busy = null, pending = null, closing = false, repathT = 0, traveling = false, cast = /* @__PURE__ */ new Map(), staff = [], customers = [], peds = [], cars = [], spawnT = 0, pedT = 0, signalT = 0, store = {
  get(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
},
  set(key, v) {
  try {
    return localStorage.setItem(key, v), true;
  } catch {
    return false;
  }
},
  del(key) {
  try {
    localStorage.removeItem(key);
  } catch {
  }
}
};
var saveBroken = false;
var TELEMETRY_URL = (() => {
  try { return String(window.BIZSIM_TELEMETRY_URL ?? "").replace(/\/$/, ""); } catch { return ""; }
})(), PLAYER_KEY = "bizsim3d.anon", runId = null;
var newRunId = () => (crypto.randomUUID?.() ?? String(Date.now()) + Math.random()).slice(0, 18);
// The run id used to live only in this page's memory, so the moment a player
// closed the tab and came back, every event after it reported no run at all --
// and the server's funnel skips those. It belongs in the save, with the run.
warmTelemetry();
function anonPlayer() {
  let id = store.get(PLAYER_KEY);
  if (!id) {
    id = (crypto.randomUUID?.() ?? String(Math.random()).slice(2)).slice(0, 18);
    store.set(PLAYER_KEY, id);
  }
  return id;
}
function playedMs(e) {
  return Math.round((e?.month ?? 0) * (e?.monthMs || ca) + (e?.activeMs || 0));
}
var PENDING_KEY = "bizsim3d.telemetry.pending", MAX_PENDING = 20;
function readPending() {
  try {
    let a = JSON.parse(store.get(PENDING_KEY) || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}
// The host this talks to sleeps when nobody is playing, and waking it takes the
// better part of a minute. A fire-and-forget POST into that window is simply
// lost -- and the event most likely to land in it is "start", the one the whole
// funnel is measured against. So a failed event is kept and sent next time.
function holdForLater(body) {
  try {
    let q = readPending();
    q.push(body), q.length > MAX_PENDING && (q = q.slice(-MAX_PENDING)), store.set(PENDING_KEY, JSON.stringify(q));
  } catch {
  }
}
function postEvent(body, keep = true) {
  return fetch(`${TELEMETRY_URL}/telemetry`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    // keepalive lets this outlive the page, which is what the leave event needs.
    // sendBeacon would send in credentials mode "include", and a browser then
    // refuses a wildcard allow-origin, so this stays on fetch.
    body: JSON.stringify(body), keepalive: true, credentials: "omit", mode: "cors"
  }).then((r) => {
    if (!r.ok && r.status !== 204 && keep) throw new Error(String(r.status));
  }).catch(() => {
    keep && holdForLater(body);
  });
}
function flushPending() {
  if (!TELEMETRY_URL) return;
  let q = readPending();
  if (!q.length) return;
  // Clear first: a second failure re-queues, and nothing is sent twice.
  store.set(PENDING_KEY, "[]");
  for (let body of q) void postEvent(body);
}
// Wake the host while the player is still in the setup wizard, so the first
// real event meets a server that is already up. Costs one request and nothing
// is read from the answer.
function warmTelemetry() {
  if (!TELEMETRY_URL) return;
  try {
    void fetch(`${TELEMETRY_URL}/health`, { credentials: "omit", mode: "cors" })
      .then(() => flushPending()).catch(() => flushPending());
  } catch {
  }
}
function track(event, data) {
  if (!TELEMETRY_URL) return;
  try {
    void postEvent({ v: 1, event, run: runId, player: anonPlayer(), at: Date.now(), ...data },
      // A page that is closing cannot be told the send failed, so there is
      // nothing to keep: queueing it would only duplicate what did get through.
      event !== "leave");
  } catch {
  }
}
function save() {
  if (!state || state.gameOver) return;
  let u = state.daily ? null : me();
  state.lastPlayedAt = state.savedAt = Date.now(), u && (state.cloudUser = u.id);
  if (store.set(saveKeyFor(state), JSON.stringify(state))) {
    saveBroken && (saveBroken = false, toast("Saving again. Your run is safe.", "good")), u && state.runId && queuePush(state.runId);
    return;
  }
  // Almost always a full quota. The month log is the fattest thing in the save
  // and the least load-bearing, so drop the old end of it and try once more.
  if (state.log.length > 80) {
    let trimmed = { ...state, log: state.log.slice(-80) };
    if (store.set(saveKeyFor(state), JSON.stringify(trimmed))) return void (state.log = trimmed.log);
  }
  saveBroken || (saveBroken = true, slate(
    "Your progress is not being saved",
    "The browser refused to store this run \u2014 usually private browsing, or no room left. Anything from here is lost if you close this tab.",
    14e3
  ));
}
// Three slots. Slot 1 keeps the original key, so every save made before slots
// existed simply turns up as your first run.
var SLOTS = 3, slotKey = (n) => n > 1 ? `${SAVE_KEY}.s${n}` : SAVE_KEY, saveKeyFor = (s) => s?.daily ? DAILY_SAVE_KEY : slotKey(s?.slot ?? 1);
function savedRuns() {
  let out = [];
  for (let n = 1; n <= SLOTS; n++) {
    let s = loadSave(slotKey(n));
    s && out.push({ n, s });
  }
  return out.sort((a, b) => (b.s.lastPlayedAt ?? 0) - (a.s.lastPlayedAt ?? 0));
}
function freeSlot() {
  for (let n = 1; n <= SLOTS; n++) if (!loadSave(slotKey(n))) return n;
  return 0;
}
// A run loaded from an account ends up on screen. Quotes and angle brackets are
// swapped for look-alikes, so nothing stored there can become markup. No real
// run contains either, and the prose reads the same.
function defang(v, depth = 0) {
  if (depth > 12) return null;
  if (typeof v == "string") return v.slice(0, 2e3).replace(/"/g, "\u201D").replace(/</g, "\u2039").replace(/>/g, "\u203A");
  if (Array.isArray(v)) return v.slice(0, 600).map((x) => defang(x, depth + 1));
  if (v && typeof v == "object") {
    let o = {};
    for (let k of Object.keys(v)) k === "__proto__" || k === "constructor" || k === "prototype" || (o[defang(k, depth + 1)] = defang(v[k], depth + 1));
    return o;
  }
  return typeof v == "number" && !isFinite(v) ? 0 : v;
}
// ---- accounts: runs saved to an account, there whenever you sign in ----
// Sign-in and storage are Supabase (its auth, plus two tables that row level
// security keeps private to each player), spoken to with plain fetch so the page
// needs no library. Runs still save on this device first, so play never waits on
// the network; a signed-in player's runs are then copied to the account, and a
// run whose copy has not landed yet stays queued until it does. With no project
// configured, every account control stays hidden.
var CLOUD = (() => {
  try {
    let url = String(window.BIZSIM_SUPABASE_URL ?? "").replace(/\/$/, ""), key = String(window.BIZSIM_SUPABASE_KEY ?? "");
    return url && key ? { url, key } : null;
  } catch {
    return null;
  }
})(), AUTH_KEY = "bizsim3d.auth", DIRTY_KEY = "bizsim3d.cloud.dirty", GONE_KEY = "bizsim3d.cloud.gone";
// cloudRuns: runs in the account that are not on this device (no free slot for them).
var cloudRuns = [], accountNote = "", syncing = null, autoSynced = false, pushTimer = 0;
function session() {
  try {
    let a = JSON.parse(store.get(AUTH_KEY) || "null");
    return a?.access_token && a.user?.id ? a : null;
  } catch {
    return null;
  }
}
var me = () => CLOUD ? session()?.user ?? null : null;
var readList = (k) => {
  try {
    let v = JSON.parse(store.get(k) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}, addTo = (k, id) => store.set(k, JSON.stringify([...new Set([...readList(k), id])].slice(-40))), dropFrom = (k, id) => store.set(k, JSON.stringify(readList(k).filter((x) => x !== id)));
function authError(body, status) {
  let m = String(body?.msg || body?.error_description || body?.message || body?.error || ""), code = String(body?.code || body?.error_code || "");
  if (/already (registered|exists)/i.test(m) || code === "user_already_exists") return "That email already has an account. Sign in instead.";
  if (/invalid login|invalid_credentials|invalid_grant/i.test(m + " " + code)) return "That email and password do not match.";
  if (/not confirmed/i.test(m)) return "Confirm your email first, then sign in.";
  if (/email/i.test(m) && /invalid/i.test(m)) return "That email does not look right.";
  if (/password/i.test(m)) return m.replace(/\.?$/, ".");
  if (status === 429) return "Too many tries. Wait a minute, then try again.";
  return m ? m.slice(0, 140) : "Something went wrong. Try again.";
}
async function authCall(path, body) {
  let res;
  try {
    res = await fetch(`${CLOUD.url}/auth/v1/${path}`, { method: "POST", headers: { apikey: CLOUD.key, "content-type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach the server. Check your connection.");
  }
  let out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(authError(out, res.status));
  return out;
}
function keepSession(a) {
  let kept = {
    access_token: a.access_token,
    refresh_token: a.refresh_token,
    expires_at: a.expires_at ?? Math.floor(Date.now() / 1e3) + (a.expires_in ?? 3600),
    user: { id: a.user.id, email: a.user.email }
  };
  return store.set(AUTH_KEY, JSON.stringify(kept)), kept;
}
async function signUp(email, password) {
  let out = await authCall("signup", { email, password });
  // A project that still asks people to confirm their email sends no session back.
  if (!out.access_token) throw new Error("Check your inbox to confirm your email, then sign in.");
  return keepSession(out);
}
var signIn = async (email, password) => keepSession(await authCall("token?grant_type=password", { email, password }));
async function freshToken() {
  let a = session();
  if (!a) return null;
  if (a.expires_at - 60 > Date.now() / 1e3) return a.access_token;
  try {
    return keepSession(await authCall("token?grant_type=refresh_token", { refresh_token: a.refresh_token })).access_token;
  } catch (err) {
    // Refused means the sign-in is over. Unreachable means try again later.
    /reach the server/.test(err.message) || forgetAccount("You were signed out. Sign in again to keep saving to your account.");
    return null;
  }
}
async function rest(path, init = {}) {
  let token = await freshToken();
  if (!token) throw new Error("Not signed in.");
  let res = await fetch(`${CLOUD.url}/rest/v1/${path}`, { ...init, headers: { apikey: CLOUD.key, authorization: `Bearer ${token}`, "content-type": "application/json", ...init.headers } });
  if (!res.ok) throw new Error(`The save server answered ${res.status}.`);
  return res.status === 204 ? null : res.json().catch(() => null);
}
function validRun(st) {
  return !!st && !!businessOf(st.business) && !!locationOf(st.location) && Array.isArray(st.history) && Array.isArray(st.roster) && Array.isArray(st.log) && typeof st.cash == "number" && !st.gameOver;
}
var savedTime = (st) => st.savedAt ?? st.lastPlayedAt ?? 0;
async function pushRun(st, keepalive = false) {
  let row = { user_id: me().id, run_id: st.runId, data: { ...st, log: st.log.slice(-80) }, updated_at: new Date(savedTime(st) || Date.now()).toISOString() };
  await rest("saved_runs?on_conflict=user_id,run_id", { method: "POST", keepalive, headers: { prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(row) });
}
// Every slot's run, by run id. Saves from before run ids existed get one now.
function localByRun() {
  let m = new Map();
  for (let n = 1; n <= SLOTS; n++) {
    let st = loadSave(slotKey(n));
    if (!st) continue;
    st.runId || (st.runId = newRunId(), store.set(slotKey(n), JSON.stringify(st)));
    m.set(st.runId, { n, s: st });
  }
  return m;
}
async function pushDirty(keepalive = false) {
  let u = me();
  if (!u) return;
  for (let id of readList(GONE_KEY)) await rest(`saved_runs?run_id=eq.${encodeURIComponent(id)}`, { method: "DELETE", keepalive }), dropFrom(GONE_KEY, id);
  let local = localByRun();
  for (let id of readList(DIRTY_KEY)) {
    let hit = local.get(id);
    hit && hit.s.cloudUser === u.id && await pushRun(hit.s, keepalive), dropFrom(DIRTY_KEY, id);
  }
}
function queuePush(id) {
  addTo(DIRTY_KEY, id), clearTimeout(pushTimer), pushTimer = setTimeout(() => pushDirty().catch(() => {
  }), 2500);
}
// A run that ends or is deleted leaves the account too. Queued, so it still
// happens if the network is down right now.
function forgetRun(st) {
  st?.cloudUser && st.runId && (addTo(GONE_KEY, st.runId), dropFrom(DIRTY_KEY, st.runId), me() && pushDirty().catch(() => {
  }));
}
function dropSave(st) {
  store.del(saveKeyFor(st)), st?.daily || forgetRun(st);
}
// Bring this device and the account into agreement: the newer copy of each run
// wins, runs only in the account fill free slots, runs this device made before
// signing in join the account, and the account's runs that were deleted on
// another device disappear here too.
function syncAccount() {
  let u = me();
  return u ? syncing ??= (async () => {
    try {
      await pushDirty();
      let rows = await rest("saved_runs?select=run_id,data") || [], local = localByRun(), seen = new Set(), added = 0, extra = [];
      for (let r of rows) {
        let st = defang(r.data);
        if (!validRun(st)) continue;
        st = { ...st, runId: r.run_id, cloudUser: u.id }, seen.add(r.run_id);
        let hit = local.get(r.run_id), n;
        if (hit) savedTime(st) > savedTime(hit.s) ? store.set(slotKey(hit.n), JSON.stringify({ ...st, slot: hit.n })) : savedTime(st) < savedTime(hit.s) && queuePush(r.run_id);
        else (n = freeSlot()) ? store.set(slotKey(n), JSON.stringify({ ...st, slot: n })) : extra.push(st);
      }
      for (let [id, { n, s: st }] of local) {
        if (seen.has(id)) continue;
        if (st.cloudUser === u.id) {
          store.del(slotKey(n));
          continue;
        }
        if (st.cloudUser) continue;
        st.cloudUser = u.id, store.set(slotKey(n), JSON.stringify(st)), await pushRun(st), added++;
      }
      return cloudRuns = extra.sort((a, b) => savedTime(b) - savedTime(a)), await syncProgress(), { added };
    } finally {
      syncing = null;
    }
  })() : Promise.resolve({ added: 0 });
}
// The career ledger and today's-city results follow the account as well.
async function syncProgress() {
  let u = me();
  if (!u) return;
  let row = (await rest("player_progress?select=ledger,daily") || [])[0], remote = row ? defang(row) : {}, led = readLedger(), rl = remote.ledger || {};
  let best = [led.best, rl.best].filter((g) => GRADE_ORDER.includes(g)).sort((a, b) => GRADE_ORDER.indexOf(b) - GRADE_ORDER.indexOf(a))[0] ?? null;
  let ledger = { best, runs: Math.max(led.runs, Number(rl.runs) || 0) }, daily = { ...readDaily(), ...remote.daily && typeof remote.daily == "object" ? remote.daily : {} };
  let keys = Object.keys(daily).sort();
  for (let k of keys.slice(0, Math.max(0, keys.length - 60))) delete daily[k];
  store.set(LEDGER_KEY, JSON.stringify(ledger)), store.set(DAILY_RESULTS_KEY, JSON.stringify(daily));
  await rest("player_progress?on_conflict=user_id", { method: "POST", headers: { prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: u.id, ledger, daily, updated_at: (/* @__PURE__ */ new Date()).toISOString() }) });
}
// Signing out takes the account's runs off this device; they are in the
// account. Anything not yet copied there stays, so nothing is ever lost.
function forgetAccount(why = "") {
  let u = session()?.user;
  if (store.del(AUTH_KEY), cloudRuns = [], autoSynced = false, accountNote = why, !u || why) return;
  let dirty = readList(DIRTY_KEY);
  for (let n = 1; n <= SLOTS; n++) {
    let st = loadSave(slotKey(n));
    st?.cloudUser === u.id && !dirty.includes(st.runId) && store.del(slotKey(n));
  }
}
async function signOut() {
  await pushDirty().catch(() => {
  });
  let a = session();
  a && fetch(`${CLOUD.url}/auth/v1/logout`, { method: "POST", headers: { apikey: CLOUD.key, authorization: `Bearer ${a.access_token}` } }).catch(() => {
  }), forgetAccount();
}
document.addEventListener("visibilitychange", () => {
  document.hidden && me() && (readList(DIRTY_KEY).length || readList(GONE_KEY).length) && (clearTimeout(pushTimer), pushDirty(true).catch(() => {
  }));
});
// Every run counts toward the three, wherever it lives.
var runCount = () => savedRuns().length + cloudRuns.length;
var accountFormHtml = (signup) => `<form class="acct-form" id="acctForm" novalidate>
    <label class="field"><span class="lbl">Email</span><input id="acctEmail" type="email" autocomplete="email" inputmode="email" spellcheck="false" maxlength="120" required></label>
    <label class="field"><span class="lbl">Password</span><input id="acctPw" type="password" autocomplete="${signup ? "new-password" : "current-password"}" maxlength="72" required${signup ? ' placeholder="At least 6 characters"' : ""}></label>
    <span class="note" id="acctMsg" role="status"></span>
    <button class="primary" type="submit" id="acctGo">${signup ? "Create account" : "Sign in"}</button>
    <button class="linkish" type="button" id="acctSwitch">${signup ? "I already have an account" : "New here? Create an account"}</button>
  </form>`;
// One form, used on the home screen and in the pause menu.
function wireAccountForm(root, signup, done, swap) {
  let form = root.querySelector("#acctForm"), msg = root.querySelector("#acctMsg"), go = root.querySelector("#acctGo"), email = root.querySelector("#acctEmail");
  email.focus(), root.querySelector("#acctSwitch").addEventListener("click", swap), form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    let e = email.value.trim().toLowerCase(), pw = root.querySelector("#acctPw").value, label = go.textContent;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return msg.textContent = "Enter your email.", void msg.classList.add("bad");
    if (pw.length < 6) return msg.textContent = signup ? "Use at least 6 characters for the password." : "Enter your password.", void msg.classList.add("bad");
    msg.classList.remove("bad"), msg.textContent = "", go.disabled = true, go.textContent = signup ? "Creating your account…" : "Signing in…";
    try {
      await (signup ? signUp(e, pw) : signIn(e, pw)), accountNote = "";
      let got = await syncAccount().catch(() => ({ added: 0, failed: true }));
      autoSynced = true, done(got);
    } catch (err) {
      msg.textContent = err.message, msg.classList.add("bad"), go.disabled = false, go.textContent = label;
    }
  });
}
function loadSave(key = SAVE_KEY) {
  let raw = store.get(key);
  if (!raw) return null;
  try {
    let s = JSON.parse(raw);
    return s && s.business && Array.isArray(s.history) && !s.gameOver ? s : null;
  } catch {
    return null;
  }
}
function ownerLook(s) {
  return s.avatar.look ?? { ...avatarLook(s.avatar), sleeves: "long" };
}
function shopNameFor(business, ownerName) {
  let noun = {
    restaurant: "Kitchen",
    convenience: "Corner Store",
    coffee: "Coffee",
    bakery: "Bakery",
    barber: "Barbershop"
  }, n = ownerName.trim();
  return n ? `${n}'s ${noun[business]}`.toUpperCase() : businessOf(business).name.toUpperCase();
}
function buildWorld(business, location, ownerName) {
  world?.dispose();
  let biz = businessOf(business);
  return world = new cl({
    business,
    location,
    accent: biz.accent,
    shopName: shopNameFor(business, ownerName),
    tagline: LOCATIONS.find((l) => l.id === location).name
  }), world.initEnv(renderer), world.firstPerson = view === "first" && mode === "play", document.documentElement.style.setProperty("--accent", biz.accent), people = [], cast.clear(), staff = [], customers = [], peds = [], cars = [], $2("labels").innerHTML = "", tags.clear(), buildCars(), mapBase = null, buildComposer(), world;
}
function addPerson(p) {
  return world.scene.add(p.root), people.push(p), world.clickables.push(p.hit), p;
}
function removePerson(p) {
  p.dispose(), people = people.filter((q) => q !== p);
  let i = world.clickables.indexOf(p.hit);
  i >= 0 && world.clickables.splice(i, 1);
  let t = tags.get(p.id);
  t && (t.remove(), tags.delete(p.id));
}
function path(from, to) {
  return world.nav.findPath(from.x, from.z, to.x, to.z);
}
function npcGo(p, to, onArrive = null) {
  let r = path(p.root.position, to);
  if (r) {
    p.walkTo(r, onArrive);
    return;
  }
  p.place(to.x, to.z, p.heading), p.walkTo([], onArrive);
}
var LANES = [
  { axis: "x", lane: 10, dir: 1, stop: 30.2 },
  { axis: "x", lane: 6, dir: -1, stop: 45.8 },
  { axis: "z", lane: 37, dir: 1, stop: 0.4 },
  { axis: "z", lane: 39, dir: -1, stop: 15.6 }
];
function buildCars() {
  let busy2 = state?.location === "high" || mode === "setup" ? 1 : state?.location === "low" ? 0.5 : 0.75, counts = [
    Math.round(5 * busy2) + 1,
    Math.round(5 * busy2) + 1,
    Math.round(3 * busy2) + 1,
    Math.round(3 * busy2) + 1
  ], kinds = ["sedan", "hatch", "suv", "sedan"];
  LANES.forEach((L, li) => {
    for (let s = 0; s < counts[li]; s++) {
      let c2 = makeCar(CAR_COLORS[(li * 3 + s * 7) % CAR_COLORS.length], kinds[(s + li) % kinds.length]), g = c2.group;
      g.rotation.y = L.axis === "x" ? L.dir === 1 ? 0 : Math.PI : L.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      let range = L.axis === "x" ? 200 : 150, along = -range / 2 + (s + 0.3 * li) / counts[li] * range + Math.random() * 6;
      L.axis === "x" ? g.position.set(along, -0.12, L.lane) : g.position.set(L.lane, -0.12, along), world.scene.add(g);
      let speed = 7.5 + Math.random() * 3;
      cars.push({
        g,
        axis: L.axis,
        lane: L.lane,
        dir: L.dir,
        speed,
        v: speed,
        len: c2.length,
        lightsF: c2.lightsF,
        lightsR: c2.lightsR
      });
    }
  });
}
function signalState() {
  let t = signalT % 30;
  return t < 13 ? { main: "g", oak: "r" } : t < 16 ? { main: "y", oak: "r" } : t < 17 ? { main: "r", oak: "r" } : t < 27 ? { main: "r", oak: "g" } : t < 29.5 ? { main: "r", oak: "y" } : { main: "r", oak: "r" };
}
function updateCars(dt) {
  signalT += dt;
  let sig = signalState();
  world.setSignals(sig.main, sig.oak);
  let night = Math.max(0, (tod - 0.7) / 0.3);
  for (let c2 of cars) {
    let pos = c2.axis === "x" ? c2.g.position.x : c2.g.position.z, front = pos + c2.dir * c2.len / 2, want = c2.speed, L = LANES.find((l) => l.axis === c2.axis && l.lane === c2.lane), light = c2.axis === "x" ? sig.main : sig.oak, toStop = (L.stop - front) * c2.dir;
    light !== "g" && toStop > -0.3 && toStop < 30 && !(light === "y" && toStop < 4) && (want = Math.min(want, Math.max(0, toStop - 0.4) * 0.7));
    let ahead = (x, z) => {
      let lat = c2.axis === "x" ? z : x, d = ((c2.axis === "x" ? x : z) - front) * c2.dir;
      return Math.abs(lat - c2.lane) < 1.7 && d > -0.5 && d < 7;
    };
    player && ahead(player.x, player.z) && (want = 0);
    for (let p of people) if (p !== player && ahead(p.x, p.z)) {
      want = 0;
      break;
    }
    for (let o of cars) {
      if (o === c2 || o.axis !== c2.axis || o.lane !== c2.lane) continue;
      let gap = ((c2.axis === "x" ? o.g.position.x : o.g.position.z) - pos) * c2.dir - (o.len + c2.len) / 2;
      gap > -1 && gap < 9 && (want = Math.min(want, Math.max(0, gap - 1.5) * 0.9, o.v));
    }
    c2.v += (want - c2.v) * Math.min(1, dt * (want < c2.v ? 3.5 : 1)), c2.axis === "x" ? (c2.g.position.x += c2.v * c2.dir * dt, c2.g.position.x * c2.dir > 100 && (c2.g.position.x = -100 * c2.dir)) : (c2.g.position.z += c2.v * c2.dir * dt, c2.g.position.z * c2.dir > (c2.dir === 1 ? 80 : 70) && (c2.g.position.z = c2.dir === 1 ? -70 : 80));
    let brake = want < c2.v - 0.3 || c2.v < 0.3;
    for (let l of c2.lightsF) l.material.emissiveIntensity = 0.2 + night * 3;
    for (let g of c2.lightsR) g.material.emissiveIntensity = 0.25 + night * 1.5 + (brake ? 2.2 : 0);
  }
}
var PED_ROUTES = [
  { a: { x: -68, z: 2 }, b: { x: 68, z: 2 } },
  { a: { x: -68, z: 2.55 }, b: { x: 68, z: 2.55 } },
  { a: { x: -68, z: 13.2 }, b: { x: 68, z: 13.2 } },
  { a: { x: -68, z: 13.65 }, b: { x: 68, z: 13.65 } },
  { a: { x: 32, z: -46 }, b: { x: 32, z: 52 } },
  { a: { x: 32.6, z: -46 }, b: { x: 32.6, z: 52 } },
  { a: { x: 43.4, z: -46 }, b: { x: 43.4, z: 52 } },
  { a: { x: 44, z: -46 }, b: { x: 44, z: 52 } }
];
function pedCap() {
  let loc = state?.location ?? "average";
  return loc === "low" ? 10 : loc === "average" ? 16 : 24;
}
function spawnPed(anywhere = false) {
  let t = PED_ROUTES[Math.floor(Math.random() * PED_ROUTES.length)], fwd2 = Math.random() < 0.5, A = fwd2 ? t.a : t.b, b = fwd2 ? t.b : t.a, p = addPerson(new Person(randomLook())), r = anywhere ? Math.random() : 0;
  p.place(A.x + (b.x - A.x) * r, A.z + (b.z - A.z) * r, Math.atan2(b.x - A.x, b.z - A.z)), p.speed = 1.15 + Math.random() * 0.4, p.walkTo([b]), peds.push({ p });
}
function crowdLevel() {
  if (!state) return 0.4;
  let last = state.history[state.history.length - 1];
  if (!last) return 0.35;
  let cap = businessOf(state.business).baseCapacityPerDay * TIER_CAPACITY_MULT[state.storeTier - 1] * (state.pavementLicence ? 1.12 : 1) * 30;
  return Math.max(0.08, Math.min(1, last.customers / cap));
}
function spawnCustomer() {
  let w = world, p = addPerson(new Person(randomLook())), dir = Math.random() < 0.5 ? 1 : -1, x0 = dir === 1 ? -30 : 30;
  p.place(x0, 2, dir === 1 ? Math.PI / 2 : -Math.PI / 2), p.speed = 1.25 + Math.random() * 0.3;
  let c2 = { p, stage: "arrive", t: 0, seat: null, q: -1 };
  customers.push(c2), p.walkTo([{ x: dir === 1 ? -0.8 : 0.8, z: 2 }], () => {
    let qi = freeQueue();
    if (qi < 0) {
      leaveCustomer(c2);
      return;
    }
    c2.q = qi, c2.stage = "toQueue", npcGo(p, w.queue[qi], () => {
      c2.stage = "queue", c2.t = 2.5 + Math.random() * 3, p.faceHeading(Math.PI);
    });
  });
}
function freeQueue() {
  let used = new Set(customers.filter((c2) => c2.stage === "toQueue" || c2.stage === "queue").map((c2) => c2.q));
  for (let i = 0; i < world.queue.length; i++) if (!used.has(i)) return i;
  return -1;
}
function leaveCustomer(c2) {
  c2.stage = "leave", c2.seat && (c2.seat.taken = false, c2.seat = null), c2.p.sitting = false;
  let dir = Math.random() < 0.5 ? 1 : -1, out = world.door.out;
  c2.p.walkTo([
    ...insideShop(c2.p.x, c2.p.z) ? path(c2.p.root.position, out) ?? [out] : [],
    { x: out.x + dir, z: 2 },
    { x: 32 * dir, z: 2 }
  ], () => {
    c2.stage = "gone";
  });
}
function updateCustomers(dt) {
  let w = world;
  for (let c2 of customers) if (c2.stage === "queue") {
    if (c2.t -= dt, c2.t <= 0) {
      let seat = w.seats.find((s) => !s.taken && Math.random() < 0.85);
      seat && Math.random() < 0.8 ? (seat.taken = true, c2.seat = seat, c2.stage = "toSeat", npcGo(c2.p, seat.approach, () => {
        c2.p.walkTo([{ x: seat.x, z: seat.z }], () => {
          seat.sit ? (c2.p.sitHeight = seat.y, c2.p.sit(seat.h)) : c2.p.faceHeading(seat.h), c2.stage = "seated", c2.t = 9 + Math.random() * 12;
        });
      })) : leaveCustomer(c2);
    }
  } else if (c2.stage === "seated" && (c2.t -= dt, c2.t <= 0)) {
    c2.p.sitting = false;
    let a = c2.seat;
    c2.p.place(a.approach.x, a.approach.z, c2.p.heading), leaveCustomer(c2);
  }
  for (let A of customers.filter((x) => x.stage === "gone")) removePerson(A.p);
  customers = customers.filter((c2) => c2.stage !== "gone"), spawnT -= dt;
  let crowd = crowdLevel();
  spawnT <= 0 && !closing && !w.closed && (spawnT = 13 - crowd * 10 + Math.random() * 3, customers.filter((c2) => c2.stage !== "leave").length < Math.min(w.seats.length + 3, 4 + crowd * 10) && spawnCustomer()), updatePeds(dt);
}
function updatePeds(dt) {
  pedT -= dt, pedT <= 0 && (pedT = 0.8 + Math.random() * 1.6, peds.length < pedCap() && spawnPed());
  for (let q of peds.filter((x) => !x.p.path.length)) removePerson(q.p);
  peds = peds.filter((q) => q.p.path.length);
}
var STAFF_LINES = [
  (n) => `${n}: "Steady so far, boss. The lunch rush is coming."`,
  (n) => `${n}: "We're low on a couple of things. I'll flag it."`,
  (n) => `${n}: "Regulars keep asking when you're in. They like seeing you."`,
  (n) => `${n}: "All good back here."`
];
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h ^= s.charCodeAt(i), h = Math.imul(h, 16777619);
  return h >>> 0;
}
function seeded(seed) {
  let s = seed || 1;
  return () => ((s = Math.imul(s ^ s >>> 15, 2246822507) ^ Math.imul(s ^ s >>> 13, 3266489909)) >>> 0) / 4294967296;
}
var RIVAL_SUB = { discount: "Cheaper than next door", quality: "Worth the walk", copycat: "You've seen this before" };
var rivalCrowd = [];
// How busy they look is how well they are actually doing. A rival with a queue
// outside is a rival taking the share you can see missing in your own books.
function buildRivalCrowd(rival) {
  for (let p of rivalCrowd) removePerson(p);
  if (rivalCrowd = [], !rival || !world) return;
  let pull = competitorAttractiveness(rival), you = playerAttractiveness(state), n = clamp2(Math.round(pull / Math.max(0.2, you) * 3), 0, 5);
  for (let i = 0; i < n; i++) {
    let x = -3.2 + i * 1.35 + (i % 2) * 0.3, p = addPerson(new Person(randomLook(seeded(hashStr(rival.name + i)))));
    p.place(x, 13.2 + (i % 2) * 0.55, Math.PI), rivalCrowd.push(p);
  }
}
function buildStaff() {
  for (let s of staff) removePerson(s.p);
  if (staff = [], !state || !world) return;
  let w = world, biz = businessOf(state.business), uniform = new THREE7.Color(biz.accent).multiplyScalar(0.55).getStyle(), team = state.roster.filter((m) => m.role !== "manager"), spots = [...w.staffSpots.slice(0, state.business === "barber" ? 1 : 3), ...w.backStaffSpots];
  team.slice(0, spots.length).forEach((m, r) => {
    let look = {
      ...randomLook(seeded(hashStr(m.name))),
      clothes: uniform,
      accessory: "apron",
      sleeves: "short",
      bottom: "pants"
    }, p = addPerson(new Person(look)), sp = spots[r];
    p.place(sp.x, sp.z, sp.h), staff.push({
      p,
      name: m.name,
      home: sp,
      line: () => {
      let cur = state?.roster.find((x) => x.id === m.id) ?? m, w = wantOf(cur);
      // Someone with something to ask you asks it, rather than reciting the weather.
      return w ? w.line(cur.name.split(" ")[0]) : STAFF_LINES[Math.floor(Math.random() * STAFF_LINES.length)](cur.name.split(" ")[0]) + ` (skill ${cur.skill}, morale ${Math.round(cur.morale)})`;
    }
    });
  }), state.business === "barber" && state.barbers.slice(0, 3).forEach((b, r) => {
    let z = [-4.8, -2.9, -1][r], look = {
      ...randomLook(seeded(hashStr(b.name))),
      clothes: "#2b2b2e",
      accessory: "scissorsPin",
      bottom: "pants"
    }, p = addPerson(new Person(look)), sp = { x: 4.95, z: z + 0.5, h: Math.PI / 2 };
    p.place(sp.x, sp.z, sp.h), staff.push({
      p,
      name: b.name,
      home: sp,
      line: () => `${b.name.split(" ")[0]}: "Chair's paid up. Book's filling."`
    });
  });
}
var CAST_EXTRA = {
  regular: { bottom: "skirt", height: 0.94 },
  landlord: { bottom: "skirt" },
  influencer: { sleeves: "short", height: 0.97 },
  accountant: { height: 0.97 },
  inspector: { height: 1 },
  banker: { height: 1.03, build: 1.08 },
  neighbor: { sleeves: "short", build: 1.15, height: 1.05 },
  contractor: { sleeves: "short", build: 1.08 },
  supplier: { build: 1.05 },
  rival: { height: 1.04 },
  manager: { sleeves: "short" }
};
function castLook(id) {
  return { ...CAST[id].look, ...CAST_EXTRA[id] };
}
function settle(npc) {
  let h = npc.home;
  h.sit ? (npc.p.sitHeight = h.sitY ?? 0.47, npc.p.sit(h.h)) : npc.p.faceHeading(h.h);
}
function ensureCast(id) {
  let npc = cast.get(id);
  if (npc) return npc;
  let home = HOMES[id] ?? { x: 0, z: 3, h: 0 }, p = addPerson(new Person(castLook(id)));
  return p.place(home.x, home.z, home.h), npc = { id, p, cards: [], home, spot: null }, cast.set(id, npc), settle(npc), npc;
}
function spawnCardCast() {
  if (!state || !world) return;
  let w = world, used = /* @__PURE__ */ new Map();
  for (let id of Object.keys(HOMES)) ensureCast(id);
  state.currentCards.forEach((card, A) => {
    if (state.completedCards.includes(A)) return;
    let speaker = card.speaker === "narrator" ? "manager" : card.speaker, npc = ensureCast(speaker);
    if (npc.cards.push(A), npc.cards.length > 1) return;
    let venue = card.venue ?? "inside";
    if (speaker === "accountant" && venue === "office") {
      npc.spot = null;
      return;
    }
    let k = used.get(venue) ?? 0;
    used.set(venue, k + 1);
    let list = w.spots[venue], base = list[k % list.length], sp = { x: base.x + Math.floor(k / list.length) * 0.8, z: base.z, h: base.h };
    npc.spot = sp;
    let p = npc.p;
    p.sitting = false, p.speed = 2, npcGo(p, sp, () => p.faceHeading(sp.h));
  });
}
function releaseNpc(npc) {
  let p = npc.p;
  p.speed = 1.5, npc.spot = null;
  let h = npc.home;
  if (Math.hypot(p.x - h.x, p.z - h.z) < 0.4) {
    settle(npc);
    return;
  }
  npcGo(p, h, () => settle(npc));
}
var lastFrameAt = performance.now(), pinch0 = 0, lastMinutesLeft = -1, paused = false;
// Anything that takes the world away from you also takes the clock away.
var clockHeld = () => paused || panelOpen || dialogOpen || mapOpen || closing || traveling || mode !== "play";
function paintClock() {
  if (!state) return;
  let e = Math.max(0, Math.ceil((monthMs() - (state.activeMs || 0)) / 6e4)), held = paused ? "p" : clockHeld() ? "h" : "";
  (e !== lastMinutesLeft || held !== lastHeldKind) && (lastMinutesLeft = e, lastHeldKind = held, $2("clockLeft").textContent = held === "p" ? "paused" : (e <= 1 ? "under a minute left" : `${e} min left`) + (held ? " \xB7 held" : ""), $2("clockLeft").classList.toggle("held", !!held));
}
function tickClock() {
  let e = performance.now(), t = Math.min(e - lastFrameAt, 1e3);
  if (lastFrameAt = e, !state) return;
  // The label has to repaint even while the clock is held, or "held" never shows.
  if (document.hidden || clockHeld()) {
    paintClock();
    return;
  }
  state.activeMs = (state.activeMs || 0) + t, pinch0 += t, pinch0 > 15e3 && (pinch0 = 0, save()), paintClock(), state.activeMs >= monthMs() && !busy && !traveling && (toast(`That is the month gone. Priya is closing the books on ${monthName(state.month + 1)}.`), closeMonth());
}
function applyWorldState() {
  if (!state || !world) return;
  let rival = state.competitors[0] ?? null;
  world.setSeason(calendarMonth(state.month + 1)), world.setRival(rival ? { name: rival.name, stance: rival.stance, sub: RIVAL_SUB[rival.stance] ?? "Now open" } : null), buildRivalCrowd(rival);
  let m = currentMenu(state);
  world.setMenu(m.heading, m.lines.map((l) => ({ name: l.name, price: formatPrice(l.price), isNew: l.isNew })), m.note), world.setRenovating(state.renovationMonthsLeft > 0);
  let mgr = managerOf(state);
  let asking = state.roster.filter((m) => m.want).length;
  world.setRota(state.business === "barber" ? `${state.barbers.length} chairs` : asking ? `${asking} waiting on you` : `${state.staff} on \xB7 ${mgr ? mgr.name + " runs it" : "no manager"}`);
}
function startMonth(fresh) {
  if (!(!state || !world)) {
    if (!state.currentCards.length) {
      let cards = drawCards(state), intro = monthOpen(state);
      state = {
        ...state,
        currentCards: cards,
        completedCards: [],
        monthIntro: intro,
        monthStory: [intro]
      }, save();
    }
    applyWorldState();
    for (let npc of cast.values()) npc.cards = [], npc.spot = null, npc.p.stop(), npc.p.place(npc.home.x, npc.home.z, npc.home.h), settle(npc);
    for (let c2 of customers) removePerson(c2.p);
    customers = [];
    for (let t of world.seats) t.taken = false;
    world.seats.filter((s) => s.x > 13).forEach((s) => s.taken = true), buildStaff(), spawnCardCast(), tod = progress() * 0.85, world.setTime(tod), fresh && player && (player.place(0, 2.7, Math.PI), fpYaw = Math.PI, fpPitch = 0, cam.target.set(0, 1, 2.7)), refreshHud(state), refreshTasks(), lastMinutesLeft = -1, paintClock(), slate(`${monthName(state.month + 1)}, year ${yearOf(state.month + 1)}`, state.monthIntro);
  }
}
function progress() {
  return !state || !state.currentCards.length ? 0 : state.completedCards.length / state.currentCards.length;
}
// The pause menu says where the run is kept, and offers the account in place.
function paintPauseAccount(form = false, signup = true) {
  let box = $2("pauseAcct"), u = me();
  if (!box) return;
  box.hidden = !CLOUD || !!state?.daily;
  if (box.hidden) return;
  if (u) return void (box.innerHTML = `<span class="note">Saving to your account, ${esc(u.email)}.</span>`);
  if (!form) {
    box.innerHTML = '<button class="secondary" type="button" id="pauseAcctGo">Save this run to an account</button>';
    return void $2("pauseAcctGo").addEventListener("click", () => paintPauseAccount(true, true));
  }
  box.innerHTML = accountFormHtml(signup), wireAccountForm(box, signup, (got) => {
    save(), box.innerHTML = `<span class="note good">${got.failed ? "Signed in. This run copies to your account once the connection is back." : `Done. This run saves to ${esc(me().email)}.`}</span>`;
  }, () => paintPauseAccount(true, !signup));
}
function setPaused(on) {
  if (mode !== "play" || !state) return;
  paused = !!on, $2("paused").hidden = !paused, paused && paintPauseAccount(), paused && exitPointerLock(), paused || (lastFrameAt = performance.now()), keys.clear(), lastHeldKind = "", paintClock(), save();
}
function venueName(v) {
  return { street: "Street", inside: "Shop floor", back: "Back room", office: "Office" }[v ?? "inside"];
}
function refreshTasks() {
  if (!state) return;
  let items = state.currentCards.map((card, i) => {
    let speaker = card.speaker === "narrator" ? "manager" : card.speaker, name = CAST[speaker].name, r = state.completedCards.includes(i);
    return {
      label: name,
      where: venueName(card.venue),
      done: r,
      onClick: () => {
      let n = cast.get(speaker);
      n && goToPerson(n);
    }
    };
  }), left = state.currentCards.length - state.completedCards.length;
  items.push({
    label: "Close the month with Priya",
    where: "Office",
    done: false,
    final: true,
    onClick: () => {
    let n = cast.get("accountant");
    n && goToPerson(n);
  }
  }), renderTasks(items, left ? `${left} waiting on you` : "Ready to close");
}
function markDone(idx) {
  !state || state.completedCards.includes(idx) || (state = { ...state, completedCards: [...state.completedCards, idx] });
}
function finishCard(npc, idx) {
  state && (markDone(idx), npc.cards = npc.cards.filter((c2) => c2 !== idx), save(), npc.cards.length || releaseNpc(npc), refreshHud(state), refreshTasks());
}
function playCard(npc) {
  if (!state) return;
  let idx = npc.cards[0], card = state.currentCards[idx];
  if (!card) return;
  if (state.completedCards.includes(idx)) {
    finishCard(npc, idx);
    return;
  }
  let spec = cardDialogSpec(card, state), thinking = false, thinkIdx = spec.options.length;
  spec.options = [...spec.options, { label: "Give me a second to think", hint: "The month keeps running. Come back before Priya closes it." }];
  startTalk(npc.p), openDialog({
    ...spec,
    onLine: (on2) => on2 ? npc.p.talk() : npc.p.quiet(),
    onPick: (i) => {
    if (i === thinkIdx) return thinking = true, null;
    if (state.completedCards.includes(idx)) return null;
    let before = state;
    state = applyOption(state, card, i), markDone(idx), save();
    let delta = state.cash - before.cash;
    refreshHud(state), delta && toast(`${delta > 0 ? "Cash in" : "Spent"} ${money(Math.abs(delta))}`, delta > 0 ? "good" : ""), applyWorldState();
    let n = card.options[i];
    return sfx(n?.cost || n?.action ? "cash" : "tap"), (card.fromEvent ? eventResponseLine(card.id, i).line : card.options[i]?.result) || null;
  },
    onClose: () => {
    if (endTalk(), thinking) {
      thinkItOver(card);
      return;
    }
    finishCard(npc, idx);
  }
  });
}
// "Give me a second to think": the card stays open for later, and the decision goes to the mentor.
function thinkItOver(card) {
  const options = card.options.map((o, i) => `${i + 1}) ${o.label}${o.cost ? ` ($${Math.round(o.cost).toLocaleString()})` : ""}`).join("; ");
  const question = `I'm deciding: "${card.title}". Options: ${options}. Which is best for my business right now, and why?`.slice(0, 390);
  const m = window.__bizsimMentor;
  if (m && m.ready && m.askAbout) m.askAbout(question);
  else toast("The card stays open \u2014 but the month doesn't wait.");
}
// ---------------- Priya's office: you sit in the chair across the desk, in first person ----------------
// Priya sits at z = -9.45 facing the desk. The owner's chair is behind the desk at z = -11.55, so you face her.
var OFFICE_CHAIR = { x: 4.4, z: -11.55, heading: 0, sitY: 0.47 };
var seatScene = null, closeRequested = false;
function sitAcrossFromPriya(then) {
  if (!state || !player || seatScene) {
    then();
    return;
  }
  let fade = $2("fade");
  seatScene = { view, yaw: cam.yaw, x: player.x, z: player.z, h: player.heading };
  closeRequested = false, player.stop(), pending = null, exitPointerLock();
  $2("fadeText").textContent = "Taking a seat\u2026", fade.classList.add("on");
  setTimeout(() => {
    if (!seatScene || !player) return;
    player.place(OFFICE_CHAIR.x, OFFICE_CHAIR.z, OFFICE_CHAIR.heading), player.sitHeight = OFFICE_CHAIR.sitY, player.sit(OFFICE_CHAIR.heading);
    Yo("first"), fpYaw = OFFICE_CHAIR.heading, fpPitch = -0.05, $2("crosshair").hidden = true;
    fade.classList.remove("on");
    setTimeout(then, 450);
  }, 450);
}
function standUp() {
  let s = seatScene;
  if (seatScene = null, closeRequested = false, !s || !player) return;
  player.sitting = false, player.place(s.x, s.z, s.h);
  Yo(s.view), cam.yaw = s.yaw, cam.target.set(player.x, 1.1, player.z);
}
function closeMonthDialog(npc) {
  if (!state) return;
  let left = state.currentCards.length - state.completedCards.length, name = monthName(state.month + 1);
  startTalk(npc.p), openDialog({
    name: "Priya",
    role: "your accountant",
    color: CAST.accountant.look.clothes,
    title: "Close the month",
    lines: left ? [`${left === 1 ? "Someone is" : `${left} people are`} still waiting on a decision from you. Close ${name} anyway? They'll remember they asked, and whatever they were holding goes with them.`] : [`Receipts are in, the till's counted. Ready to close out ${name}?`],
    options: [
      { label: `Close ${name}`, hint: "Run the month and read the numbers" },
      { label: "Not yet", hint: "Keep working the shop" }
    ],
    onLine: (on2) => on2 ? npc.p.talk() : npc.p.quiet(),
    onPick: (i) => (i === 0 && (closeRequested = true, setTimeout(closeMonth, 50)), null),
    onClose: () => {
      endTalk();
      closeRequested || standUp(); // "Not yet": get up again. Closing the month keeps you seated through the recap.
    }
  });
}
function closeMonth() {
  // A finished run can still reach here: the keyboard shortcut and a queued
  // dialog pick both fire after showEnd(), which would run month 25 of 24.
  if (!state || !world || closing || state.gameOver) return;
  closing = true, exitPointerLock();
  let fade = $2("fade");
  $2("fadeText").textContent = "Closing the books\u2026", fade.classList.add("on"), setTimeout(() => {
    let outcome = endMonth(state);
    sfx(outcome.record.profit >= 0 ? "cash" : "bad");
    let story = monthRecap(outcome.record, outcome.state);
    state = outcome.state;
    let r = outcome.record;
    track("month", {
      month: r.month, business: state.business, location: state.location,
      revenue: r.revenue, profit: r.profit, cash: r.cash, stock: r.stock,
      stockBought: r.stockBought, waste: r.waste, customers: r.customers,
      reputation: r.reputation, morale: r.morale, condition: Math.round(state.condition),
      loan: Math.round(state.loan), share: Math.round((r.marketShare ?? 0) * 100),
      decisions: outcome.state.plan?.decisionsMade ?? 0,
      bankrupt: !!state.bankrupt, playMs: playedMs(state)
    });
    for (let npc of cast.values()) npc.cards.length && (npc.cards = [], releaseNpc(npc));
    refreshTasks(), state.gameOver ? dropSave(state) : save(), fade.classList.remove("on"), tod = 1, world.setTime(1), refreshHud(state);
    let next = state.gameOver ? "the results" : `${monthName(state.month + 1)}`;
    let panel = openPanel(`${monthName(outcome.record.month)} closes`, recapHtml(outcome, story, next), void 0, { noClose: true });
    countUp($2("recapBig"), outcome.record.profit, 1100, signed);
    setTimeout(() => $2("recapSwing")?.classList.remove("hushed"), 700);
    setTimeout(() => revealRows(panel, ".pl tr"), 900);
    setTimeout(() => revealRows(panel, ".news li", 90), 1500);
    $2("recapGo").addEventListener("click", () => {
      if (sfx("tap"), closePanel(), closing = false, standUp(), state.gameOver) {
        showEnd();
        return;
      }
      fade.classList.add("on"), $2("fadeText").textContent = `${monthName(state.month + 1)}`, setTimeout(() => {
        startMonth(true), fade.classList.remove("on");
      }, 700);
    });
  }, 750);
}
function showEnd() {
  if (!state) return;
  mode = "end", exitPointerLock();
  let score = scoreGame(state), el = $2("end");
  track("end", {
    month: state.month, months: state.maxMonths, length: state.runLength,
    business: state.business, location: state.location,
    grade: score.grade, valuation: score.valuation,
    bankrupt: !!state.bankrupt, cash: Math.round(state.cash), playMs: playedMs(state)
  });
  let before = readLedger(), led = recordRun(score.grade, !!state.bankrupt), gained = CARRY.filter((c2) => c2.grade === led.best && led.best !== before.best);
  let daily = state.daily ? recordDaily(state, score) : null;
  el.innerHTML = endHtml(state, score, led, gained, daily), el.hidden = false;
  for (let id of ["hud", "tasks", "minimap", "crosshair"]) $2(id).hidden = true;
  $2("endAgain").addEventListener("click", () => {
    el.hidden = true, dropSave(state), state = null, showSetup();
  });
  $2("endCopy")?.addEventListener("click", (ev) => {
    // Some browsers refuse the clipboard. Then the line is selected for you instead.
    let line = $2("endShare").textContent, said = (t) => (ev.target.textContent = t),
      pick2 = () => (getSelection().selectAllChildren($2("endShare")), said("Selected"));
    navigator.clipboard ? navigator.clipboard.writeText(line).then(() => said("Copied"), pick2) : pick2();
  });
  // Same city, same luck, a second go at it. Only for your own runs: today's
  // city already has its own button on the first screen.
  $2("endReplay")?.addEventListener("click", () => {
    let s = state, again = { ...applyCarry(freshState(s.business, s.location, s.ownerName, s.avatar, s.runLength, s.seed)), runId: newRunId(), slot: s.slot ?? 1 };
    el.hidden = true, dropSave(s), state = null, beginPlay(), startRunWith(again, true);
  });
}
var talkPartner = null;
function startTalk(p) {
  player && (sfx("tap", 0.35), player.stop(), pending = null, talkPartner = p, p.stop(), p.sitting || p.face(player.x, player.z), player.face(p.x, p.z), p.lookTarget = player.root.position, cA() || exitPointerLock());
}
function endTalk() {
  talkPartner && (talkPartner.lookTarget = null, talkPartner.quiet()), talkPartner = null, cam.focus = null;
}
function chat(p, t, o, A, a) {
  startTalk(p), p.wave(), setTimeout(() => p.rest(), 1400), openDialog({
    name: t,
    role: o,
    color: A,
    lines: a,
    onLine: (on2) => on2 ? p.talk() : p.quiet(),
    onClose: endTalk
  });
}
function residentChat(npc) {
  if (!state) return;
  let t = state, phase = phaseDisplay(t.macro.phase).label.toLowerCase(), c2 = CAST[npc.id], last = t.history[t.history.length - 1], lines = {
    neighbor: [
      t.macro.phase === "boom" ? "Memberships are flying out the door. People have money right now. Spend some of yours on the place while it lasts." : t.macro.phase === "recession" ? "Cancellations every morning. Folks are tightening up. Watch your fixed costs, that's all I'll say." : `Economy feels ${phase} from where I stand. Foot traffic past my door looks about the same as yours.`,
      t.reputation > 65 ? "My members talk about your place after spin class. That's free advertising." : "Want a tip? Get out on the street and shake hands. The market square is where this block talks."
    ],
    regular: [
      t.reputation > 70 ? "Best spot on the block, dear. I tell everyone at bridge club." : t.reputation < 40 ? "I'll keep coming, dear. But people are talking, and not kindly. Fix it." : "Still settling in, aren't you? You'll find your feet.",
      t.fatigue > 55 ? "Same things on offer every time I come in. Surprise me, would you?" : "This bench is lovely this time of day. Come sit when you need to think."
    ],
    banker: [
      t.loan ? `You owe us ${money(t.loan)} at ${t.interestRate.toFixed(1)}%. Rates are drifting with the economy, which is ${phase}.` : `Your account is clean. If you need a line of credit, the door's open. Current rate is ${t.interestRate.toFixed(1)}%.`,
      "Walk into the branch any time to borrow or pay down. It takes a little groundwork on your end."
    ],
    accountant: [last ? `Last month you ${last.profit >= 0 ? "made" : "lost"} ${money(Math.abs(last.profit))}. The full breakdown is in the books.` : "First month. I'll keep the receipts straight, you keep the customers happy."],
    manager: [
      t.morale < 50 ? "Team's worn thin, boss. A bonus or a lighter week would go a long way." : "Floor's covered. If you want to help, the kitchen could use hands at lunch.",
      `We've got ${t.staff} on the roster. Morale's around ${Math.round(t.morale)}.`
    ],
    supplier: [
      t.supplierDealMonths > 0 ? `Your contract has ${t.supplierDealMonths} more months at the locked rate. Best deal on my route.` : "Prices are moving with the economy. When I get a good contract to offer, you'll hear it first.",
      "Truck's loaded for the restaurants down Oak. Busy week."
    ],
    contractor: [
      t.renovationMonthsLeft > 0 ? "Your reno is on schedule. Mostly." : `Your place is tier ${t.storeTier}. When you want to grow it, I'm the one you call.`,
      "This frame goes up a floor a month if the steel shows up."
    ],
    inspector: [
      t.inspectionDue ? "You're on my list this season. Keep the back room clean and the team staffed." : "Just walking the district. Clean kitchens make for quiet days.",
      `Your premises look about ${Math.round(t.condition)} out of 100 from the street.`
    ],
    landlord: [
      `Rent's ${money(t.rentCurrent)} a month on your lease, ${t.leaseMonthsLeft} months to go before it re-prices.`,
      "I keep my buildings in good order. I expect the same from my tenants."
    ],
    influencer: [
      t.reputation > 60 ? "Your place keeps popping up on my feed. People like it." : "I post where the vibe is. Make me want to post you.",
      "This caf\xE9 has the best light on the block. Content gold."
    ],
    rival: [
      t.competitors.length ? `${t.competitors[0].name} is doing just fine, thanks for asking.` : "Just looking around. Nice block. Lot of potential.",
      "May the better shop win."
    ]
  };
  chat(npc.p, c2.name, c2.role, c2.look.clothes, lines[npc.id] ?? ["Busy day. Talk later."]);
}
function interFor(npc) {
  let c2 = CAST[npc.id], p = npc.p, card = npc.cards.length ? state.currentCards[npc.cards[0]] : void 0;
  if (card) return {
    key: `cast:${npc.id}`,
    x: p.x,
    z: p.z,
    r: 1.7,
    label: `Talk to ${c2.name}`,
    sub: card.title,
    enabled: true,
    run: () => playCard(npc),
    person: p,
    priority: 2
  };
  if (npc.id === "accountant") {
    let left = state.currentCards.length - state.completedCards.length;
    return {
      key: "cast:accountant",
      x: p.x,
      z: p.z,
      r: 1.7,
      label: "Close the month with Priya",
      sub: left ? `${left} still waiting` : "Everything is handled",
      enabled: true,
      run: () => sitAcrossFromPriya(() => closeMonthDialog(npc)),
      person: p,
      priority: 2
    };
  }
  return {
    key: `cast:${npc.id}`,
    x: p.x,
    z: p.z,
    r: 1.6,
    label: `Chat with ${c2.name}`,
    sub: c2.role,
    enabled: true,
    run: () => residentChat(npc),
    person: p
  };
}
function activityInter(id, anchor) {
  let o = world.anchors[anchor];
  if (!o || !state) return null;
  let act = ACTIVITIES.find((x) => x.id === id), ok = canDoActivity(state, id);
  return {
    key: id,
    x: o.x,
    z: o.z,
    r: o.r,
    mesh: o.mesh,
    label: act.label(state.business),
    sub: ok.ok ? `${act.hint} \xB7 \u2212${act.energy} energy` : ok.why,
    enabled: ok.ok,
    run: () => {
    let check = canDoActivity(state, id);
    if (!check.ok) {
      toast(check.why, "bad"), sfx("bad", 0.4);
      return;
    }
    busy = {
      t: 1.6,
      face: { x: o.x, z: o.z },
      done: () => {
      let r = doActivity(state, id);
      state = r.state, toast(r.line, "good"), sfx("good"), refreshHud(state), save();
    }
    };
  }
  };
}
function errandInter(def) {
  let p = (world.places ?? []).find((q) => q.id === def.place);
  if (!p || !state) return null;
  if ((def.unsuited ?? []).includes(state.business)) return null;
  if (def.once === "ever" && def.has?.(state)) return null;
  let ok = canDoErrand(state, def.id), cash = errandCash(state, def);
  return {
    key: `errand:${def.id}`,
    x: p.x, z: p.z, r: 2.1,
    label: def.label(state.business),
    sub: ok.ok ? `${def.hint} \xB7 \u2212${def.energy} energy${cash ? ` \xB7 ${money(cash)}` : ""}` : ok.why,
    enabled: ok.ok,
    priority: 1,
    run: () => {
    let check = canDoErrand(state, def.id);
    if (!check.ok) {
      toast(check.why, "bad"), sfx("bad", 0.4);
      return;
    }
    busy = {
      t: 1.8,
      face: { x: p.x, z: p.z },
      done: () => {
      let r = doErrand(state, def.id);
      state = r.state, toast(r.line, "good"), sfx("good"), refreshHud(state), applyWorldState(), save();
    }
    };
  }
  };
}
function interactions() {
  if (!state || !world) return [];
  let w = world, out = [];
  for (let npc of cast.values()) out.push(interFor(npc));
  for (let n of staff) out.push({
    key: `staff:${n.name}`,
    x: n.p.x,
    z: n.p.z,
    r: 1.4,
    label: `Chat with ${n.name.split(" ")[0]}`,
    sub: "your staff",
    enabled: true,
    person: n.p,
    priority: -1,
    run: () => chat(n.p, n.name, "on your team", n.p.look.clothes, [n.line()])
  });
  for (let [id, anchor] of [
    ["serve", "register"],
    ["clean", "sink"],
    ["help", "prep"],
    ["books", "desk"],
    ["scout", "rival"],
    ["network", "market"]
  ]) {
    let it = activityInter(id, anchor);
    it && out.push(it);
  }
  for (let def of ERRANDS) {
    let it = errandInter(def);
    it && out.push(it);
  }
  let menu = w.anchors.menu;
  out.push({
    key: "menu",
    x: menu.x,
    z: menu.z,
    r: menu.r,
    mesh: menu.mesh,
    priority: 1,
    label: "Work the menu board",
    sub: `${PRICE_LEVELS.find((p) => p.id === state.priceLevel).name} pricing \xB7 change it here`,
    enabled: true,
    run: openMenuBoard
  });
  let rota = w.anchors.rota;
  rota && out.push({
    key: "rota",
    x: rota.x,
    z: rota.z,
    r: rota.r,
    mesh: rota.mesh,
    priority: 1,
    label: "Check the rota",
    sub: state.business === "barber" ? `${state.barbers.length} chairs working` : `${state.staff} on the floor \xB7 hire, promote, let go`,
    enabled: true,
    run: openRota
  });
  let bank = w.anchors.bank;
  out.push({
    key: "bank",
    x: bank.x,
    z: bank.z,
    r: bank.r,
    label: "Walk into Civic Savings",
    sub: `borrow or repay \xB7 ${LOAN_AP} AP to borrow`,
    enabled: true,
    run: openBank
  });
  let ads = w.anchors.ads;
  out.push({
    key: "ads",
    x: ads.x,
    z: ads.z,
    r: ads.r,
    mesh: ads.mesh,
    label: "Book an ad",
    sub: `now: ${MARKETING_TIERS.find((t) => t.id === state.marketingTier).name}`,
    enabled: true,
    run: openAds
  });
  let bench2 = w.anchors.bench, rs = canRest(state), br = canTakeBreak(state);
  out.push({
    key: "bench",
    x: bench2.x,
    z: bench2.z,
    r: bench2.r,
    mesh: bench2.mesh,
    label: "Sit down",
    sub: rs.ok ? `+${REST_ENERGY} energy for ${restMins()} min of the month` : br.ok ? "or step away for a month" : rs.why,
    enabled: rs.ok || br.ok,
    run: openBench
  });
  let vend = w.anchors.vending, cheapest = Math.min(...PICK_ME_UPS.map((p) => p.cost));
  return vend && out.push({
    key: "vending",
    x: vend.x,
    z: vend.z,
    r: vend.r,
    mesh: vend.mesh,
    label: "Vending machine",
    sub: `energy from ${money(cheapest)} \u2014 no time off the clock`,
    enabled: true,
    run: openVending
  }), out;
}
// Resting and the vacation share the bench, so the bench is a panel.
function openBench() {
  exitPointerLock();
  let render = () => {
    let rs = canRest(state), br = canTakeBreak(state), mgr = managerOf(state),
      el = openPanel("The park bench", `
        <p class="note">Energy is ${Math.round(state.energy)} of 100 \u2014 ${energyTier(state.energy).name.toLowerCase()}. Sitting costs you the one thing you cannot buy back.</p>
        <div class="choice-list">
          <button class="choice" type="button" id="benchRest" ${rs.ok ? "" : "disabled"}><b>Sit down a while</b><span class="num">+${REST_ENERGY}</span><small>${rs.ok ? `${restMins()} min off your month, and nobody is watching the floor.` : rs.why}</small></button>
          <button class="choice" type="button" id="benchBreak" ${br.ok ? "" : "disabled"}><b>Take a real break</b><span class="num">full</span><small>${br.ok ? `${mgr.name} runs the shop for a month. Trade is quieter while you are gone.` : br.why}</small></button>
        </div>`);
    el.querySelector("#benchRest")?.addEventListener("click", () => {
      let r = takeRest(state);
      if (!r.ok) {
        toast(r.line, "bad"), sfx("bad", 0.4);
        return;
      }
      state = r.state, toast(r.line, "good"), sfx("good"), refreshHud(state), save(), paintClock(), closePanel();
    }), el.querySelector("#benchBreak")?.addEventListener("click", () => {
      if (!canTakeBreak(state).ok) {
        toast(canTakeBreak(state).why, "bad"), sfx("bad", 0.4);
        return;
      }
      state = takeBreak(state), toast("You actually rested. Full tank.", "good"), sfx("good"), refreshHud(state), save(), closePanel();
    });
  };
  render();
}
function openVending() {
  exitPointerLock();
  let render = () => {
    let el = openPanel("Pavement vending", `
      <p class="note">Energy is ${Math.round(state.energy)} of 100, and you have ${money(state.cash)}. None of this costs you time \u2014 only money, and in one case, next month.</p>
      <div class="choice-list">
        ${PICK_ME_UPS.map((p) => {
      let can = canBuyPickMeUp(state, p.id), gain = pickMeUpValue(state, p.id), had = (state.pickMeUps ?? {})[p.id] ?? 0;
      return `<button class="choice" type="button" data-pick="${p.id}" ${can.ok ? "" : "disabled"}><b>${esc(p.name)}</b><span class="num">${money(p.cost)} \u00b7 +${gain}</span><small>${can.ok ? `${esc(p.blurb)} ${esc(p.note(had))}.` : esc(can.why)}</small></button>`;
    }).join("")}
      </div>
      ${state.crashDebt > 0 ? `<p class="note">You are ${state.crashDebt} energy in debt to the cans. It comes out of you when the month closes.</p>` : ""}`);
    el.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => {
      let r = buyPickMeUp(state, b.dataset.pick);
      if (!r.ok) {
        toast(r.line, "bad"), sfx("bad", 0.4);
        return;
      }
      state = r.state, toast(r.line, "good"), sfx("cash"), refreshHud(state), save(), render();
    }));
  };
  render();
}
function openBank() {
  exitPointerLock();
  let render = () => {
    let el = openPanel("Civic Savings", bankHtml(state));
    el.querySelector("#bankBorrow")?.addEventListener("click", () => {
      let en = canSpendEnergy(state, GROWTH_ENERGY.loan);
      state.ap < LOAN_AP || (en.ok ? (state = spendEnergy({ ...borrow(state), ap: state.ap - LOAN_AP }, GROWTH_ENERGY.loan), toast(`Borrowed ${money(5e3)}`, "good"), sfx("cash"), refreshHud(state), save(), render()) : (toast(en.why, "bad"), sfx("bad", 0.4)));
    }), el.querySelector("#bankRepay")?.addEventListener("click", () => {
      state = repay(state), toast("Paid down the loan", "good"), sfx("cash"), refreshHud(state), save(), render();
    });
  };
  render();
}
function rotaHtml(s) {
  let biz = businessOf(s.business), isBarber = s.business === "barber", need = staffNeededNow(s), wage = wagePerHead(s),
    mgr = managerOf(s), floor = s.roster.filter((m) => m.role !== "manager"), hire = canHire(s), bonus = Math.round(s.staff * STAFF_BONUS_PER_HEAD * s.macro.cpi),
    first = !s.history.length,
    read = isBarber ? "Chairs are rented, not salaried, so the only wage here is a manager's." : first ? `${s.staff} on the floor. No month has been run yet, so there is nothing to measure them against.` : s.staff >= need ? `${s.staff} on the floor covers what last month asked for.` : `${s.staff} on the floor, and last month wanted about ${need}. Short-staffed costs you morale and reputation every month it lasts.`;
  return `
    <p class="note">${read}</p>
    <dl class="fit-rows">
      <div><dt>On the floor</dt><dd>${s.staff}</dd></div>
      <div><dt>Wage each</dt><dd>${money(wage)}/mo</dd></div>
      <div><dt>Payroll</dt><dd>${money(isBarber ? (mgr ? wage * MANAGER_WAGE_PREMIUM : 0) : wage * (s.staff + (mgr ? MANAGER_WAGE_PREMIUM : 0)))}/mo</dd></div>
      <div><dt>Team morale</dt><dd>${Math.round(s.morale)} / 100</dd></div>
    </dl>
    <h3 class="sec-h">Who is on</h3>
    <div class="rota-list">
      ${(mgr ? [mgr, ...floor] : floor).map((m) => {
      let pro = canPromote(s, m.id), cut = m.role !== "manager" && s.staff > 1, w = wantOf(m), c = w ? wantCost(s, m) : null, can = w ? canGrantWant(s, m.id) : null,
        price = w ? [c.cash ? money(c.cash) : "", c.ap ? `${c.ap} AP` : "", `${c.energy} energy`].filter(Boolean).join(" \xB7 ") : "";
      return `<div class="rota-row${w ? " asking" : ""}"><span><b>${esc(m.name)}</b>${m.role === "manager" ? ' <span class="pill">manager</span>' : ""}${w ? ` <span class="pill want">${esc(w.short)}</span>` : ""}<small>skill ${m.skill} \xB7 morale ${Math.round(m.morale)} \xB7 ${m.monthsEmployed} mo here</small></span>
        <span class="rota-acts">${pro.ok ? `<button class="secondary" type="button" data-promote="${m.id}">Make manager</button>` : ""}${cut ? `<button class="secondary danger" type="button" data-letgo="${m.id}">Let go</button>` : ""}</span></div>
        ${w ? `<div class="rota-want"><span><em>${esc(w.ask(m.name))}</em><small>${esc(w.fix)} \xB7 ${price}${can.ok ? "" : ` \xB7 ${can.why}`}</small></span><button class="secondary" type="button" data-want="${m.id}" ${can.ok ? "" : "disabled"}>Sort it</button></div>` : ""}`;
    }).join("") || '<p class="note">Nobody but you.</p>'}
    </div>
    <h3 class="sec-h">Changes</h3>
    <div class="choice-list">
      ${isBarber ? "" : `<button class="choice" type="button" id="rotaHire" ${hire.ok ? "" : "disabled"}><b>Take someone on</b><span class="num">${HIRE_AP} AP</span><small>${hire.ok ? `${money(wage)} a month from next payroll \xB7 ${HIRE_ENERGY} energy` : hire.why}</small></button>`}
      <button class="choice" type="button" id="rotaBonus" ${s.cash >= bonus && s.morale < 95 ? "" : "disabled"}><b>Pay a bonus</b><span class="num">${money(bonus)}</span><small>${s.morale >= 95 ? "They could not be much happier." : s.cash < bonus ? "Not enough cash." : "+14 morale across the team"}</small></button>
    </div>
    ${mgr ? "" : '<p class="note">With no manager, the shop has nobody to hold it while you step away.</p>'}`;
}
function openRota() {
  exitPointerLock();
  let render = () => {
    let p = openPanel("The rota", rotaHtml(state));
    p.querySelector("#rotaHire")?.addEventListener("click", () => {
      let can = canHire(state);
      if (!can.ok) return toast(can.why, "bad"), void sfx("bad", 0.4);
      state = spendEnergy(hireOne(state), HIRE_ENERGY, "Hired someone"), toast("New name on the rota.", "good"), sfx("cash"), refreshHud(state), save(), buildStaff(), applyWorldState(), render();
    });
    p.querySelector("#rotaBonus")?.addEventListener("click", () => {
      let next = payStaffBonus(state);
      if (next === state) return toast("Nothing doing.", "bad"), void sfx("bad", 0.4);
      state = next, toast("Bonus paid. The room lifted.", "good"), sfx("cash"), refreshHud(state), save(), render();
    });
    p.querySelectorAll("[data-want]").forEach((b) => b.addEventListener("click", () => {
      let id = b.dataset.want, can = canGrantWant(state, id), m = state.roster.find((x) => x.id === id), w = wantOf(m || {});
      if (!can.ok) return toast(can.why, "bad"), void sfx("bad", 0.4);
      state = spendEnergy(grantWant(state, id), w.energy, `Sorted ${m.name} out`), toast(w.done(m.name), "good"), sfx("good"), refreshHud(state), save(), buildStaff(), render();
    }));
    p.querySelectorAll("[data-promote]").forEach((b) => b.addEventListener("click", () => {
      let id = b.dataset.promote, can = canPromote(state, id);
      if (!can.ok) return toast(can.why, "bad"), void sfx("bad", 0.4);
      state = spendEnergy(promote(state, id), PROMOTE_ENERGY, "Promoted a manager"), toast("You have a manager.", "good"), sfx("good"), refreshHud(state), save(), buildStaff(), applyWorldState(), render();
    }));
    p.querySelectorAll("[data-letgo]").forEach((b) => b.addEventListener("click", () => {
      let id = b.dataset.letgo, m = state.roster.find((x) => x.id === id), en = canSpendEnergy(state, LETGO_ENERGY);
      if (!en.ok) return toast(en.why, "bad"), void sfx("bad", 0.4);
      confirmPanel(`Let ${m.name} go?`, `${money(wagePerHead(state))} in severance, and the rest of the floor will feel it. This cannot be undone.`, "Let them go", () => {
        state = spendEnergy(letGo(state, id), LETGO_ENERGY, `Let ${m.name} go`), toast(`${m.name} has gone.`, "bad"), sfx("bad", 0.5), refreshHud(state), save(), buildStaff(), applyWorldState(), render();
      }, render);
    }));
  };
  render();
}
// A second look before anything you cannot take back.
function confirmPanel(title, body, yes, onYes, onNo) {
  let p = openPanel(title, `<p class="note">${esc(body)}</p><div class="go-row"><button class="secondary" type="button" id="cfNo">Keep things as they are</button><button class="primary danger" type="button" id="cfYes">${esc(yes)}</button></div>`);
  p.querySelector("#cfYes").addEventListener("click", onYes), p.querySelector("#cfNo").addEventListener("click", () => onNo ? onNo() : closePanel());
}
function openMenuBoard() {
  exitPointerLock();
  let render = () => {
    openPanel(currentMenu(state).heading, menuHtml(state)).querySelectorAll("[data-price]").forEach((b) => b.addEventListener("click", () => {
      let id = b.dataset.price, can = canSetPrice(state, id);
      if (!can.ok) return toast(can.why, "bad"), void sfx("bad", 0.4);
      let up = PRICE_LEVELS.findIndex((p) => p.id === id) > PRICE_LEVELS.findIndex((p) => p.id === state.priceLevel);
      state = spendEnergy({ ...state, priceLevel: id, priceMonth: state.month, ap: state.ap - PRICE_AP }, PRICE_ENERGY, "Redid the menu board"),
        up && (state = queueChain(state, "price-landed", 2)),
        state.log = [...state.log, `\u{1F3F7}\uFE0F Reprinted the board at ${priceLevelOf(id).name.toLowerCase()} prices.`],
        toast(`${priceLevelOf(id).name} prices are up on the board.`, "good"), sfx("cash"), refreshHud(state), save(), applyWorldState(), render();
    }));
  };
  render();
}
function openAds() {
  exitPointerLock();
  let render = () => {
    openPanel("Advertising", adsHtml(state)).querySelectorAll("[data-tier]").forEach((b) => b.addEventListener("click", () => {
      let id = b.dataset.tier, t = MARKETING_TIERS.find((x) => x.id === id), needsAp = t.cost > 0 && state.marketingTier !== id;
      let en2 = needsAp ? canSpendEnergy(state, GROWTH_ENERGY.ads) : { ok: true };
      if (needsAp && !en2.ok) return toast(en2.why, "bad"), void sfx("bad", 0.4);
      needsAp && state.ap < ADS_AP || (state = spendEnergy({ ...state, marketingTier: id, ap: state.ap - (needsAp ? ADS_AP : 0) }, needsAp ? GROWTH_ENERGY.ads : 0), toast(id === "none" ? "Ads switched off" : `${t.name} booked`, "good"), sfx(id === "none" ? "tap" : "cash"), refreshHud(state), save(), render());
    }));
  };
  render();
}
var nearest = null;
function updatePrompt() {
  let el = $2("prompt");
  if (!player || dialogOpen || panelOpen || busy || mode !== "play" || traveling || closing || paused) {
    el.hidden = true, nearest = null;
    return;
  }
  let best = null, bestScore = 1 / 0, fx = Math.sin(fpYaw), fz = Math.cos(fpYaw);
  for (let it of interactions()) {
    let dx = it.x - player.x, dz = it.z - player.z, d = Math.hypot(dx, dz);
    if (d > it.r) continue;
    let score = d - (it.priority ?? 0) * 0.6;
    view === "first" && d > 0.01 && (score -= (dx * fx + dz * fz) / d * 0.8), score < bestScore && (bestScore = score, best = it);
  }
  (best?.key !== nearest?.key || best && nearest && (best.sub !== nearest.sub || best.label !== nearest.label)) && best && (el.innerHTML = `<kbd>E</kbd><span>${best.label}</span>${best.sub ? `<small>${best.sub}</small>` : ""}`, el.classList.toggle("off", !best.enabled)), nearest = best, el.hidden = !best;
}
function goTo(it) {
  if (!player || dialogOpen || panelOpen || busy || closing || traveling) return;
  if (Math.hypot(player.x - it.x, player.z - it.z) <= it.r * 0.9) {
    it.run();
    return;
  }
  let r = path(player.root.position, { x: it.x, z: it.z });
  if (!r) {
    toast("You can't get there from here.", "bad"), sfx("bad", 0.4);
    return;
  }
  pending = it;
  let far = Math.hypot(player.x - it.x, player.z - it.z) > 14;
  player.speed = far ? RUN : WALK, player.walkTo(r);
}
function goToPerson(npc) {
  if (!player) return;
  if (Math.hypot(player.x - npc.p.x, player.z - npc.p.z) < 22) {
    goTo(interFor(npc));
    return;
  }
  let p = npc.p, fx = Math.sin(p.heading), fz = Math.cos(p.heading), free = world.nav.nearestFree(p.x + fx * 1.2, p.z + fz * 1.2), x = free ? world.nav.wx(free[0]) : p.x + fx * 1.2, z = free ? world.nav.wz(free[1]) : p.z + fz * 1.2;
  travelTo({ name: CAST[npc.id].name, x, z, h: Math.atan2(p.x - x, p.z - z) }, () => goTo(interFor(npc)));
}
var WALK_MS_PER_UNIT = 760, TRAVEL_MIN = 8e3, TRAVEL_MAX = 9e4;
function travelMs(place) {
  if (!player) return 0;
  let d = Math.hypot(place.x - player.x, place.z - player.z);
  return Math.round(clamp2(d * WALK_MS_PER_UNIT, TRAVEL_MIN, TRAVEL_MAX));
}
function travelWords(ms) {
  let sec = Math.round(ms / 1e3);
  return sec < 60 ? `${Math.round(sec / 5) * 5} sec` : `${(sec / 60).toFixed(1).replace(/\.0$/, "")} min`;
}
function travelTo(place, after) {
  if (!player || !world || dialogOpen || closing || traveling) return;
  traveling = true, sfx("tap", 0.35), closeMap();
  let cost = place.free ? 0 : travelMs(place);
  cost && state && (state.activeMs = (state.activeMs || 0) + cost, paintClock(), save());
  let fade = $2("fade");
  $2("fadeText").textContent = cost ? `Heading to ${place.name} \xB7 ${travelWords(cost)}` : `Heading to ${place.name}`, fade.classList.add("on"), setTimeout(() => {
    player.stop(), pending = null, player.place(place.x, place.z, place.h), fpYaw = place.h, fpPitch = 0, cam.target.set(place.x, 1, place.z), cam.yaw = place.h + Math.PI, fade.classList.remove("on"), traveling = false, after?.();
  }, 520);
}
var mapBase = null, MAPPAD = 4;
function mapExtent() {
  return {
    x0: BOUNDS.x0 - MAPPAD,
    z0: BOUNDS.z0 - MAPPAD,
    x1: BOUNDS.x1 + MAPPAD,
    z1: BOUNDS.z1 + MAPPAD
  };
}
var MAP_COLORS = {
  road: "#3c434b",
  walk: "#8d9296",
  building: "#c9bfae",
  park: "#7aa05a",
  lot: "#57606a",
  site: "#a58a62",
  shop: ""
};
function paintMapBase(scale) {
  let e = mapExtent(), c2 = document.createElement("canvas");
  c2.width = Math.ceil((e.x1 - e.x0) * scale), c2.height = Math.ceil((e.z1 - e.z0) * scale);
  let g = c2.getContext("2d");
  g.fillStyle = "#d9d4c7", g.fillRect(0, 0, c2.width, c2.height);
  let rect = (r, color) => {
    g.fillStyle = color, g.fillRect((r.x0 - e.x0) * scale, (r.z0 - e.z0) * scale, (r.x1 - r.x0) * scale, (r.z1 - r.z0) * scale);
  }, order = ["walk", "road", "park", "lot", "site", "building", "shop"];
  for (let k of order) for (let n of world.mapRects) n.kind === k && rect(n, k === "shop" ? businessOf(world.opts.business).accent : MAP_COLORS[k]);
  g.strokeStyle = "rgba(0,0,0,0.18)", g.lineWidth = 1;
  for (let r of world.mapRects) (r.kind === "building" || r.kind === "shop") && g.strokeRect((r.x0 - e.x0) * scale + 0.5, (r.z0 - e.z0) * scale + 0.5, (r.x1 - r.x0) * scale - 1, (r.z1 - r.z0) * scale - 1);
  return c2;
}
function markers() {
  let out = [];
  for (let npc of cast.values()) npc.cards.length && state?.currentCards[npc.cards[0]] ? out.push({ x: npc.p.x, z: npc.p.z, kind: "need" }) : npc.id === "accountant" && out.push({ x: npc.p.x, z: npc.p.z, kind: "close" });
  return out;
}
function drawMarker(g, x, y, kind, s) {
  g.beginPath(), kind === "need" ? (g.fillStyle = "#ff8a3d", g.arc(x, y, 5 * s, 0, Math.PI * 2), g.fill(), g.fillStyle = "#1b1208", g.font = `800 ${8 * s}px system-ui`, g.textAlign = "center", g.textBaseline = "middle", g.fillText("!", x, y + 0.5)) : kind === "close" && (g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#f2b632", g.fillRect(x - 4.5 * s, y - 4.5 * s, 9 * s, 9 * s), g.fillStyle = "#1b1208", g.font = `800 ${8 * s}px system-ui`, g.textAlign = "center", g.textBaseline = "middle", g.fillText("$", x, y + 0.5));
}
function drawYou(g, x, y, heading, s) {
  g.save(), g.translate(x, y), g.rotate(-heading + Math.PI), g.fillStyle = "#ffffff", g.strokeStyle = "#131a21", g.lineWidth = 2, g.beginPath(), g.moveTo(0, -7 * s), g.lineTo(5 * s, 6 * s), g.lineTo(0, 3 * s), g.lineTo(-5 * s, 6 * s), g.closePath(), g.stroke(), g.fill(), g.restore();
}
function updateMinimap() {
  let mm = $2("minimap");
  if (mm.hidden || !world || !player) return;
  let W = mm.width, H = mm.height, scale = 2.2;
  mapBase || (mapBase = paintMapBase(scale));
  let e = mapExtent(), g = mm.getContext("2d"), px = (player.x - e.x0) * scale, pz = (player.z - e.z0) * scale;
  g.fillStyle = "#d9d4c7", g.fillRect(0, 0, W, H), g.drawImage(mapBase, W / 2 - px, H / 2 - pz);
  for (let m of markers()) drawMarker(g, W / 2 + (m.x - player.x) * scale, H / 2 + (m.z - player.z) * scale, m.kind, 1);
  drawYou(g, W / 2, H / 2, view === "first" ? fpYaw : player.heading, 1);
}
function openMap2() {
  if (!world || !player || mode !== "play" || dialogOpen) return;
  exitPointerLock(), $2("help").hidden = true;
  let scale = 4, base = paintMapBase(scale), e = mapExtent(), cv = openMap(world.places.map((p) => ({ id: p.id, name: p.name, away: player ? travelWords(travelMs(p)) : "" })), (id) => {
    let p = world.places.find((q) => q.id === id);
    p && travelTo(p);
  }).querySelector("canvas");
  cv.width = base.width, cv.height = base.height;
  let a = cv.getContext("2d");
  (() => {
    a.drawImage(base, 0, 0), a.font = '600 13px "Atkinson Hyperlegible", system-ui', a.textAlign = "center", a.textBaseline = "middle";
    for (let p of world.places) {
      let x = (p.x - e.x0) * scale, y = (p.z - e.z0) * scale;
      a.fillStyle = "#131a21", a.beginPath(), a.arc(x, y, 5, 0, Math.PI * 2), a.fill(), a.fillStyle = "#f1ede3", a.beginPath(), a.arc(x, y, 2.5, 0, Math.PI * 2), a.fill();
    }
    a.font = '600 11px "Atkinson Hyperlegible", system-ui';
    for (let s of world.mapRects) if (s.label) {
      let r = ((s.x0 + s.x1) / 2 - e.x0) * scale, n = ((s.z0 + s.z1) / 2 - e.z0) * scale;
      if (a.measureText(s.label).width > (s.x1 - s.x0) * scale - 4) continue;
      a.fillStyle = "rgba(19,26,33,0.8)", a.fillText(s.label, r, n);
    }
    a.fillStyle = "rgba(19,26,33,0.55)", a.font = "700 12px system-ui", a.fillText("MAIN ST", (-50 - e.x0) * scale, (8 - e.z0) * scale), a.save(), a.translate((38 - e.x0) * scale, (-30 - e.z0) * scale), a.rotate(-Math.PI / 2), a.fillText("OAK AVE", 0, 0), a.restore();
    for (let m of markers()) drawMarker(a, (m.x - e.x0) * scale, (m.z - e.z0) * scale, m.kind, 1.5);
    drawYou(a, (player.x - e.x0) * scale, (player.z - e.z0) * scale, view === "first" ? fpYaw : player.heading, 1.5);
  })(), cv.addEventListener("click", (ev) => {
    let r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * cv.width / scale + e.x0, z = (ev.clientY - r.top) / r.height * cv.height / scale + e.z0, best = world.places[0], bd = 1 / 0;
    for (let p of world.places) {
      let d = Math.hypot(p.x - x, p.z - z);
      d < bd && (bd = d, best = p);
    }
    bd < 9 && travelTo(best);
  });
}
function Yo(v) {
  view = v, world && (world.firstPerson = v === "first"), player && player.setVisible(v === "third"), v === "first" && player && (fpYaw = player.heading, fpPitch = 0), v === "third" && (cA() || K.mode === "free" || exitPointerLock(), cam.yaw = fpYaw + Math.PI), $2("crosshair").hidden = v !== "first" || mode !== "play", $2("btnView").innerHTML = `<span class="long">${v === "first" ? "3rd person" : "1st person"}</span><span class="short">${v === "first" ? "3rd" : "1st"}</span>` + (touchy ? "" : '<kbd class="key">V</kbd>'), $2("btnView").setAttribute("aria-pressed", String(v === "first")), updateLockHint(), world && world.setTime(tod), resize();
}
function exitPointerLock() {
  document.pointerLockElement && (K.game = true, document.exitPointerLock?.());
}
var lockBlocked = false;
function updateLockHint() {
  $2("lockHint").hidden = !((view === "first" && K.mode === "drag" || cA()) && mode === "play" && !document.pointerLockElement && !touchy && !lockBlocked && !dialogOpen && !panelOpen && !mapOpen && $2("help").hidden);
}
function lockFailed() {
  performance.now() - K.softAt < 1500 || (lockBlocked || toast(K.mode === "lock" ? "Mouse capture is blocked here, so the mouse steers from the sides of the screen instead." : "Mouse capture is blocked here. Drag to look around and click to use things."), lockBlocked = true, updateLockHint());
}
function tryLock() {
  try {
    let r = canvas2.requestPointerLock?.();
    r && typeof r.catch == "function" && r.catch(lockFailed);
  } catch {
    lockFailed();
  }
}
document.addEventListener("pointerlockchange", updateLockHint);
var K = {
  mode: "drag", // the cursor is never captured: drag to look around, click to walk and use things
  auto: true,
  game: false,
  softAt: 0,
  over: false,
  mx: 0,
  my: 0,
  told: false,
  cur: ""
};
function cA() {
  return K.mode === "lock" && !touchy;
}
function sf() {
  return !touchy && (K.mode === "free" || K.mode === "lock" && lockBlocked);
}
function resetSetupStep() {
  setupStep = 0, dailyMode = false, setupView = "home";
}
function beginPlay() {
  if (!cA() || lockBlocked || document.pointerLockElement === canvas2) return;
  K.softAt = performance.now();
  let e = (t) => {
    t && (t.name === "SecurityError" || /sandbox/i.test(t.message || "")) && (K.softAt = 0, lockFailed());
  };
  try {
    let t = canvas2.requestPointerLock?.();
    t && typeof t.catch == "function" && t.catch(e);
  } catch (t) {
    e(t);
  }
}
function resumeIfIdle() {
  K.auto && mode === "play" && !dialogOpen && !panelOpen && !mapOpen && !closing && !traveling && $2("help").hidden && beginPlay(), updateLockHint();
}
var rf = { lock: "Locked", free: "Free", drag: "Drag" };
function Tr() {
  let e = $2("btnMouse");
  e && (e.hidden = true); // there is only one mouse mode now, so the Mouse: switch is hidden
}
function Ra(e) {
  K.cur !== e && (K.cur = e, canvas2.style.cursor = e);
}
function nf(e) {
  if (!sf() || !K.over || mode !== "play" || dialogOpen || panelOpen || mapOpen || closing || traveling || busy) {
    Ra("");
    return;
  }
  let t = canvas2.getBoundingClientRect(), o = (K.mx - t.left) / Math.max(1, t.width) * 2 - 1, A = (K.my - t.top) / Math.max(1, t.height) * 2 - 1, a = (n, i) => {
    let l = Math.abs(n);
    return l <= i ? 0 : Math.sign(n) * Math.pow(Math.min(1, (l - i) / (1 - i)), 1.4);
  }, s = a(o, 0.34), r = a(A, 0.62);
  Ra(s < 0 ? "w-resize" : s > 0 ? "e-resize" : ""), view === "first" ? (fpYaw -= s * 2.3 * e, fpPitch = Math.max(-1.3, Math.min(1.3, fpPitch - r * 1.2 * e))) : (cam.yaw -= s * 2.3 * e, cam.pitch = Math.max(0.22, Math.min(1.35, cam.pitch + r * 0.7 * e)));
}
document.addEventListener("pointerlockchange", () => {
  document.pointerLockElement === canvas2 ? (K.auto = true, K.told || (K.told = true, toast("Your mouse steers now. Tab shows the cursor, Esc frees it."))) : (K.game || (K.auto = false), K.game = false);
}), canvas2.addEventListener("pointerleave", () => K.over = false), document.addEventListener("pointerlockerror", lockFailed);
var keys = /* @__PURE__ */ new Set();
window.addEventListener("keydown", (e) => {
  if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA") return;
  let t = e.key.toLowerCase();
  if (t === "tab" && mode === "play" && cA() && !lockBlocked && !panelOpen && !mapOpen && !closing && !traveling) {
    e.preventDefault(), document.pointerLockElement ? exitPointerLock() : (K.auto = true, beginPlay()), updateLockHint();
    return;
  }
  if ((t === "h" || e.key === "?") && mode === "play" && !dialogOpen && !panelOpen && !mapOpen && !closing && !traveling) {
    e.preventDefault(), $2("btnHelp").click();
    return;
  }
  if (t === "shift" && keys.add("shift"), closing || traveling) {
    ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "e", "enter"].includes(t) && e.preventDefault();
    return;
  }
  if (mode === "play" && !dialogOpen) {
    if (t === "escape" && (panelOpen && !panelLocked || mapOpen)) {
      e.preventDefault(), panelLocked || closePanel(), closeMap();
      return;
    }
    if (panelOpen || mapOpen) {
      t === "m" && mapOpen && closeMap();
      return;
    }
    if ((t === "e" || t === "enter" || t === " ") && nearest && !seatScene) {
      e.preventDefault(), nearest.run();
      return;
    }
    if (t === "p") {
      setPaused(!paused);
      return;
    }
    if (paused) {
      t === "escape" && setPaused(false);
      return;
    }
    if (t === "b") {
      openBooks();
      return;
    }
    if (t === "m") {
      openMap2();
      return;
    }
    if (t === "v") {
      Yo(view === "first" ? "third" : "first");
      return;
    }
  }
  ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(t) && (keys.add(t), e.preventDefault(), mode === "play" && !document.pointerLockElement && resumeIfIdle());
}), window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase())), window.addEventListener("blur", () => keys.clear());
var pointers = /* @__PURE__ */ new Map(), dragged = false, markerT = 0;
canvas2.addEventListener("pointerdown", (e) => {
  if (document.pointerLockElement !== canvas2 && (canvas2.setPointerCapture(e.pointerId), pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }), dragged = false, pointers.size === 2)) {
    let [t, o] = [...pointers.values()];
    markerT = Math.hypot(t.x - o.x, t.y - o.y);
  }
}), canvas2.addEventListener("pointermove", (e) => {
  if (document.pointerLockElement === canvas2) {
    if (dialogOpen || panelOpen) return;
    view === "first" ? (fpYaw -= e.movementX * 24e-4, fpPitch = Math.max(-1.3, Math.min(1.3, fpPitch - e.movementY * 24e-4))) : mode === "play" && (cam.yaw -= e.movementX * 32e-4, cam.pitch = Math.max(0.22, Math.min(1.35, cam.pitch + e.movementY * 24e-4)));
    return;
  }
  e.pointerType === "mouse" && (K.mx = e.clientX, K.my = e.clientY, K.over = !e.buttons);
  let t = pointers.get(e.pointerId);
  if (!t) return;
  let o = e.clientX - t.x, A = e.clientY - t.y;
  if (t.x = e.clientX, t.y = e.clientY, pointers.size === 2) {
    let [a, s] = [...pointers.values()], r = Math.hypot(a.x - s.x, a.y - s.y);
    markerT && view === "third" && (cam.dist = clampDist(cam.dist * (markerT / r))), markerT = r, dragged = true;
    return;
  }
  Math.hypot(e.clientX - t.sx, e.clientY - t.sy) > 7 && (dragged = true), dragged && mode === "play" && (view === "first" ? (fpYaw -= o * 5e-3, fpPitch = Math.max(-1.3, Math.min(1.3, fpPitch - A * 4e-3))) : (cam.yaw -= o * 65e-4, cam.pitch = Math.max(0.22, Math.min(1.35, cam.pitch + A * 4e-3))));
}), canvas2.addEventListener("pointerup", (e) => {
  if (document.pointerLockElement === canvas2) {
    if (dialogOpen) {
      let o = document.getElementById("dlgOpts");
      e.button === 0 && (!o || o.hidden) && document.getElementById("dlgLine")?.click();
      return;
    }
    mode === "play" && e.button === 0 && clickCenter();
    return;
  }
  let t = pointers.get(e.pointerId);
  if (pointers.delete(e.pointerId), pointers.size < 2 && (markerT = 0), !(!t || dragged || mode !== "play" || e.button > 0)) {
    if ((view === "first" && K.mode === "drag" || cA()) && !touchy && !lockBlocked && !dialogOpen && !panelOpen) {
      K.auto = true, tryLock();
      return;
    }
    ff(e.clientX, e.clientY);
  }
}), canvas2.addEventListener("pointercancel", (e) => pointers.delete(e.pointerId)), canvas2.addEventListener("wheel", (e) => {
  e.preventDefault(), view === "third" && (cam.dist = clampDist(cam.dist * (1 + Math.sign(e.deltaY) * 0.1)));
}, { passive: false }), canvas2.addEventListener("contextmenu", (e) => e.preventDefault());
var clampDist = (d) => Math.max(3.5, Math.min(30, d)), ray = new THREE7.Raycaster(), ndc = new THREE7.Vector2();
function pickAt(nx, ny) {
  if (!world) return null;
  ndc.set(nx, ny), ray.setFromCamera(ndc, camera);
  let hits = ray.intersectObjects(world.clickables.filter((o) => o.visible !== false && o !== player?.hit), true), all = interactions();
  for (let h of hits.slice(0, 3)) {
    let o = h.object;
    for (; o; ) {
      let person = o.userData.person, it = all.find((i) => person && i.person === person || !person && i.mesh === o);
      if (it) return it;
      if (person) break;
      o = o.parent;
    }
  }
  return null;
}
function clickCenter() {
  if (!player || dialogOpen || panelOpen || busy || closing || traveling) return;
  let it = pickAt(0, 0);
  it ? goTo(it) : nearest && nearest.run();
}
function ff(cx, cy) {
  if (bubble.on && dialogOpen) {
    bubble.advance?.();
    return;
  }
  if (!world || !player || dialogOpen || panelOpen || busy || closing || traveling) return;
  let o = canvas2.getBoundingClientRect(), nx = (cx - o.left) / o.width * 2 - 1, ny = -((cy - o.top) / o.height) * 2 + 1, it = pickAt(nx, ny);
  if (it) {
    goTo(it);
    return;
  }
  let plane = new THREE7.Plane(new THREE7.Vector3(0, 1, 0), 0), pt = new THREE7.Vector3(), hit = false, solid = sceneryHit();
  if (solid) {
    let nav = world.nav, reach = nav.areaAt(nav.ci(player.x), nav.cj(player.z)), d = ray.ray.direction, hl2 = Math.hypot(d.x, d.z) || 1;
    for (let t = 0; t < 45; t += 0.25) {
      let x = solid.point.x - d.x / hl2 * t, z = solid.point.z - d.z / hl2 * t, i = nav.ci(x), j2 = nav.cj(z);
      if (nav.freeCell(i, j2) && (!reach || nav.areaAt(i, j2) === reach)) {
        pt.set(x, 0, z), hit = true;
        break;
      }
    }
  }
  if (hit || ray.ray.intersectPlane(plane, pt)) {
    pending = null;
    let u = Math.max(BOUNDS.x0 + 0.5, Math.min(BOUNDS.x1 - 0.5, pt.x)), f = Math.max(BOUNDS.z0 + 0.5, Math.min(BOUNDS.z1 - 0.5, pt.z)), r2 = path(player.root.position, { x: u, z: f });
    if (!r2) {
      marker(u, f, true);
      return;
    }
    let end = r2[r2.length - 1];
    player.speed = Math.hypot(end.x - player.x, end.z - player.z) > 14 ? RUN : WALK, player.walkTo(r2), marker(end.x, end.z);
  }
}
function sceneryHit() {
  if (!world) return null;
  for (let h of ray.intersectObjects(world.scene.children, true)) {
    let m = h.object;
    if (m.isPoints || m === markerMesh || m.material === world.skyMat || m.material?.visible === false) continue;
    let o = m, ok = true;
    for (; o; ) {
      if (!o.visible || o.userData.person) {
        ok = false;
        break;
      }
      o = o.parent;
    }
    if (ok) return h.point.y < 0.05 ? null : h;
  }
  return null;
}
var markerMesh = null, gA = 0;
function marker(x, z, blocked = false) {
  world && (markerMesh || (markerMesh = new THREE7.Mesh(new THREE7.RingGeometry(0.22, 0.32, 24).rotateX(-Math.PI / 2), new THREE7.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8, depthWrite: false }))), markerMesh.material.color.set(blocked ? "#ff7466" : "#ffffff"), world.scene.add(markerMesh), markerMesh.position.set(x, groundY(x, z) + 0.03, z), gA = 0.8);
}
window.addEventListener("pointerdown", or, true), window.addEventListener("keydown", or, true);
var Ur = () => `Sound: ${ar() ? "On" : "Off"}`;
$2("btnSound").textContent = Ur(), $2("btnSound").addEventListener("click", () => {
  Fl(!ar()), $2("btnSound").textContent = Ur(), sfx("tap");
}), $2("prompt").addEventListener("click", () => {
  if (seatScene) return;
  !closing && !traveling && nearest?.run();
}), $2("btnBooks").addEventListener("click", () => openBooks()), $2("btnMap").addEventListener("click", () => openMap2()), $2("minimap").addEventListener("click", () => openMap2()), $2("btnView").addEventListener("click", () => Yo(view === "first" ? "third" : "first")), $2("btnHelp").addEventListener("click", () => {
  let e = $2("help");
  e.hidden = !e.hidden, e.hidden ? setTimeout(resumeIfIdle, 0) : exitPointerLock(), $2("btnHelp").setAttribute("aria-expanded", String(!e.hidden)), $2("btnGfx").textContent = `Graphics: ${gfx === "high" ? "High" : "Fast"}`;
}), Tr(), $2("btnMouse")?.addEventListener("click", () => {
  K.mode = K.mode === "lock" ? "free" : K.mode === "free" ? "drag" : "lock", store.set("bizsim3d.mouselook", K.mode), Tr(), Ra(""), K.mode === "lock" ? (K.auto = true, $2("help").hidden = true, $2("btnHelp").setAttribute("aria-expanded", "false"), beginPlay()) : exitPointerLock(), updateLockHint();
});
for (let e of ["hud", "tasks"]) $2(e).addEventListener("click", () => setTimeout(resumeIfIdle, 0));
$2("btnGfx").addEventListener("click", () => {
  gfx = gfx === "high" ? "fast" : "high", store.set(GFX_KEY, gfx), store.set(GFX_KEY + ".chosen", "1"), Qe.done = true, $2("btnGfx").textContent = `Graphics: ${gfx === "high" ? "High" : "Fast"}`, buildComposer();
}), $2("btnTitle").addEventListener("click", () => {
  mode !== "play" || dialogOpen || closing || (save(), closePanel(), state = null, showSetup());
}), $2("tasksToggle").addEventListener("click", () => {
  let e = $2("tasks");
  e.classList.toggle("min");
  let t = e.classList.contains("min");
  $2("tasksToggle").textContent = t ? "Show" : "Hide", $2("tasksToggle").setAttribute("aria-expanded", String(!t));
});
function openBooks() {
  state && mode === "play" && !dialogOpen && (exitPointerLock(), openPanel(`The books \xB7 ${monthName(state.month + 1)}`, booksHtml(state)));
}
var tags = /* @__PURE__ */ new Map(), v3 = new THREE7.Vector3();
function updateTags() {
  if (!world || mode !== "play" || !state || !player) {
    for (let s of tags.values()) s.hidden = true;
    return;
  }
  let seen = /* @__PURE__ */ new Set(), w = canvas2.clientWidth, h = canvas2.clientHeight, show = (p, html, cls, onClick) => {
    seen.add(p.id);
    let el = tags.get(p.id);
    el || (el = document.createElement("div"), el.className = "tag", el.addEventListener("click", () => el.go?.()), $2("labels").appendChild(el), tags.set(p.id, el)), el.go = onClick, el.dataset.html !== html && (el.innerHTML = html, el.dataset.html = html), el.className = `tag ${cls}`, v3.set(p.x, p.root.position.y + (p.sitting ? 1.55 : 2) * p.scale, p.z).project(camera);
    let vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
    el.hidden = !vis || dialogOpen || traveling, vis && (el.style.transform = `translate(${(v3.x + 1) / 2 * w}px, ${(1 - v3.y) / 2 * h}px) translate(-50%, -100%)`);
  }, range = view === "first" ? 18 : 30;
  for (let npc of cast.values()) {
    let c2 = CAST[npc.id], d = Math.hypot(npc.p.x - player.x, npc.p.z - player.z), done = state.completedCards.length >= state.currentCards.length;
    npc.cards.length && state.currentCards[npc.cards[0]] ? d < 60 && show(npc.p, `<span class="bang">!</span>${c2.name}`, "", () => goToPerson(npc)) : npc.id === "accountant" && d < 40 ? show(npc.p, `${done ? '<span class="bang" style="background:var(--accent)">$</span>' : ""}Priya`, done ? "" : "quiet", () => goToPerson(npc)) : d < Math.min(range, 10) && show(npc.p, c2.name, "quiet", () => goTo(interFor(npc)));
  }
  for (let s of staff) Math.hypot(s.p.x - player.x, s.p.z - player.z) < 5 && show(s.p, s.name.split(" ")[0], "quiet", () => {
    let it = interactions().find((i) => i.person === s.p);
    it && goTo(it);
  });
  for (let [id, el] of tags) seen.has(id) || (el.hidden = true);
}
function cf(e) {
  if (!world) return;
  let t = world.nav;
  for (let o of people) {
    if (o.sitting || !o.path.length) continue;
    let A = o.path[0], a = A.x - o.x, s = A.z - o.z, r = Math.hypot(a, s);
    if (r < 0.05) continue;
    a /= r, s /= r;
    let n = 0, i = 0;
    for (let g of people) {
      if (g === o) continue;
      let c = g.x - o.x, v = g.z - o.z, m = c * c + v * v;
      if (m > 3.3 || m < 1e-6) continue;
      let P = Math.sqrt(m), h = c * a + v * s, w = -c * s + v * a;
      if (h > -0.2 && h < 1.6 && Math.abs(w) < 0.65) {
        let B = w >= 0 ? -1 : 1, C = (1 - Math.max(0, h) / 1.6) * (1 - Math.abs(w) / 0.65);
        n += -s * B * C, i += a * B * C;
      }
      P < 0.55 && (n -= c / P * (0.55 - P) * 3, i -= v / P * (0.55 - P) * 3);
    }
    if (!n && !i) continue;
    let l = o.speed * e * 0.9, u = o.x + n * l, f = o.z + i * l;
    t.isFree(u, f) && (o.root.position.x = u, o.root.position.z = f);
  }
  for (let o of people) o !== player && (o.root.visible = !(view === "first" && player && Math.hypot(o.x - camera.position.x, o.z - camera.position.z) < 0.7));
}
function occludedDist(target, yaw, pitch, dist) {
  if (!world || !player) return dist;
  let occ = insideShop(player.x, player.z) ? world.occluders : [...world.occluders, world.shopOccluder], dx = Math.sin(yaw) * Math.cos(pitch), dz = Math.cos(yaw) * Math.cos(pitch), dy = Math.sin(pitch);
  for (let i = 1; i <= 28; i++) {
    let t = i / 28 * dist, x = target.x + dx * t, z = target.z + dz * t, y = target.y + dy * t;
    for (let b of occ) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && y < b.h) return Math.max(2.2, t - 0.8);
  }
  return dist;
}
var Qe = { t0: 0, frames: 0, stage: 0, done: false };
function df() {
  if (store.get(GFX_KEY + ".chosen")) {
    Qe.done = true;
    return;
  }
  Qe.t0 = performance.now() + 2500, Qe.frames = 0, Qe.done = false;
}
function wf() {
  if (Qe.done || mode !== "play" || !Qe.t0 || document.hidden) return;
  let e = performance.now();
  if (e < Qe.t0) return;
  Qe.frames++;
  let t = (e - Qe.t0) / 1e3;
  if (t < 4) return;
  let o = Qe.frames / t;
  if (o >= 28) {
    Qe.done = true;
    return;
  }
  if (gfx === "high") gfx = "fast", store.set(GFX_KEY, gfx), buildComposer(), toast(`Switched to Fast graphics to keep things smooth (${Math.max(1, Math.round(o))} fps on High). You can change it in the ? menu.`);
  else {
    Qe.done = true;
    return;
  }
  Qe.stage++, Qe.t0 = e + 1500, Qe.frames = 0;
}
var clock = new THREE7.Clock(), MAX_DT = window.__maxDt ?? 0.05, fwd = new THREE7.Vector3(), curDist = PLAY_VIEW.dist, curPitch = PLAY_VIEW.pitch;
function frame() {
  requestAnimationFrame(frame);
  let e = performance.now();
  rr(e);
  let dt = Math.min(MAX_DT, clock.getDelta());
  if (!world) return;
  wf(), nf(dt), Tf(dt);
  let o = world;
  if (player && mode === "play") {
    state && (player.speed = WALK * energyTier(state.energy).pace, player.setWeary((45 - Math.min(45, state.energy)) / 45));
    let mx = 0, mz = 0;
    if (!dialogOpen && !panelOpen && !mapOpen && !busy && !seatScene && !traveling && ((keys.has("w") || keys.has("arrowup")) && (mz -= 1), (keys.has("s") || keys.has("arrowdown")) && (mz += 1), (keys.has("a") || keys.has("arrowleft")) && (mx -= 1), (keys.has("d") || keys.has("arrowright")) && (mx += 1)), mx || mz) {
      pending = null, player.stop();
      let len = Math.hypot(mx, mz), yaw = view === "first" ? fpYaw + Math.PI : cam.yaw, sy = Math.sin(yaw), cy = Math.cos(yaw), dx = (mx * cy + mz * sy) / len, dz = (-mx * sy + mz * cy) / len, sp = (keys.has("shift") ? RUN : WALK + 0.6) * energyTier(state.energy).pace, p = { x: player.x + dx * sp * dt, z: player.z + dz * sp * dt };
      collide(p, 0.28, o.colliders);
      for (let m of people) {
        if (m === player) continue;
        let ox = p.x - m.x, oz = p.z - m.z, d = Math.hypot(ox, oz);
        d < 0.52 && d > 1e-4 && (p.x = m.x + ox / d * 0.52, p.z = m.z + oz / d * 0.52);
      }
      let moved = Math.hypot(p.x - player.x, p.z - player.z);
      view === "first" ? player.setHeading(fpYaw) : player.face(p.x, p.z), player.root.position.x = p.x, player.root.position.z = p.z, player.animate(dt, moved / dt, groundY);
    } else if (player.update(dt, groundY, o.colliders), view === "first" && player.path.length) {
      let r = player.heading - fpYaw;
      r = Math.atan2(Math.sin(r), Math.cos(r)), fpYaw += r * Math.min(1, dt * 4);
    } else view === "first" && !talkPartner && player.setHeading(fpYaw);
    if (pending?.person) {
      let tp = pending.person;
      if (pending.x = tp.x, pending.z = tp.z, repathT -= dt, repathT <= 0 && Math.hypot(player.x - tp.x, player.z - tp.z) > pending.r * 0.85) {
        repathT = 0.6, player.speed = Math.hypot(player.x - tp.x, player.z - tp.z) > 4 ? RUN : WALK;
        let n = path(player.root.position, { x: tp.x, z: tp.z });
        n ? player.walkTo(n) : (pending = null, player.stop());
      }
    }
    if (pending && Math.hypot(player.x - pending.x, player.z - pending.z) <= pending.r * 0.85) {
      let it = pending;
      pending = null, player.stop(), it.run();
    } else pending && !player.path.length && (pending = null);
    if (busy) {
      if (busy.face && (player.face(busy.face.x, busy.face.z), view === "first")) {
        let want = Math.atan2(busy.face.x - player.x, busy.face.z - player.z);
        fpYaw += Math.atan2(Math.sin(want - fpYaw), Math.cos(want - fpYaw)) * Math.min(1, dt * 5);
      }
      if (player.work(), busy.t -= dt, busy.t <= 0) {
        let b = busy;
        busy = null, player.quiet(), b.done();
      }
    }
  }
  for (let a of people) a !== player && a.update(dt, groundY);
  if (cf(dt), tickClock(), state && mode === "play" ? updateCustomers(dt) : mode === "setup" && updatePeds(dt), updateCars(dt), state && mode === "play") {
    let a = Math.min(1, (state.activeMs || 0) / monthMs()), s = previewOwner ?? (closing ? 1 : 0.05 + Math.max(progress(), a) * 0.78);
    tod += (s - tod) * Math.min(1, dt * 0.6), o.setTime(tod);
  }
  if (mode === "play" && player && view === "first") {
    if (talkPartner) {
      let hx = talkPartner.x - player.x, hz = talkPartner.z - player.z, u = Math.atan2(hx, hz);
      fpYaw += Math.atan2(Math.sin(u - fpYaw), Math.cos(u - fpYaw)) * Math.min(1, dt * 5);
      let eyeT = talkPartner.root.position.y + (talkPartner.sitting ? 1.2 : 1.6) * talkPartner.scale, wantP = Math.atan2(eyeT - player.eyeHeight, Math.hypot(hx, hz));
      fpPitch += (wantP - fpPitch) * Math.min(1, dt * 5);
    }
    let eye = player.eyeHeight, lx = Math.sin(fpYaw) * Math.cos(fpPitch), lz = Math.cos(fpYaw) * Math.cos(fpPitch), ly = Math.sin(fpPitch);
    camera.position.set(player.x + Math.sin(fpYaw) * 0.12, eye, player.z + Math.cos(fpYaw) * 0.12), camera.lookAt(camera.position.x + lx, camera.position.y + ly, camera.position.z + lz), cam.target.set(player.x, 1, player.z);
  } else {
    if (mode === "play" && player) {
      cam.target.set(player.x, 1.1, player.z); // always dead centre: no easing, no side offset
    } else cam.orbit && (cam.yaw = 0.35 + Math.sin(performance.now() * 8e-5) * 0.55);
    let dist = cam.focus ? Math.min(cam.dist, cam.focusDist) : cam.dist, pitch = cam.focus ? Math.min(cam.pitch, 0.45) : cam.pitch;
    mode === "play" && (dist = occludedDist(cam.target, cam.yaw, pitch, dist)), curDist += (dist - curDist) * Math.min(1, dt * (dist < curDist ? 10 : 3)), curPitch += (pitch - curPitch) * Math.min(1, dt * 4), fwd.set(Math.sin(cam.yaw) * Math.cos(curPitch), Math.sin(curPitch), Math.cos(cam.yaw) * Math.cos(curPitch)), camera.position.copy(cam.target).addScaledVector(fwd, curDist), camera.lookAt(cam.target);
  }
  markerMesh && gA > 0 && (gA -= dt, markerMesh.material.opacity = Math.max(0, gA), markerMesh.scale.setScalar(1 + (0.8 - gA) * 0.6), gA <= 0 && markerMesh.removeFromParent());
  let pInside = !!player && mode === "play" && insideShop(player.x, player.z);
  o.update(dt, cam.target, camera.position, pInside, player ? player.root.position : cam.target), camera.updateMatrixWorld(), updatePrompt(), updateTags(), updateBubble(), minimapT -= dt, minimapT <= 0 && (minimapT = 0.1, updateMinimap()), Ee && gfx === "high" ? Ee.render(dt) : renderer.render(o.scene, camera), zo.lastWork = performance.now() - e;
}
var minimapT = 0, previewOwner = null, PRESET_LOOKS = [
  ...OWNER_PRESETS.map((p) => ({ ...p.look, accessory: void 0, sleeves: "long", pants: "#2d3440" })),
  {
    skin: "#a86a45",
    hair: "long",
    hairColor: "#14100e",
    clothes: "#c25f7a",
    pants: "#1f2328",
    sleeves: "short",
    bottom: "pants"
  },
  {
    skin: "#f6d5b8",
    hair: "bun",
    hairColor: "#d1a866",
    clothes: "#2f6f7a",
    pants: "#5a5550",
    sleeves: "long",
    bottom: "skirt"
  },
  {
    skin: "#4f3122",
    hair: "bald",
    hairColor: "#14100e",
    clothes: "#d1c4a8",
    pants: "#3a3a3e",
    sleeves: "short"
  }
], sel = { business: "coffee", location: "average", length: "standard", look: { ...PRESET_LOOKS[0] }, name: "" };
try {
  let raw = JSON.parse(store.get(PREF_KEY) ?? "{}");
  Object.assign(sel, raw);
} catch {
}
BUSINESSES.some((e) => e.id === sel.business) || (sel.business = "coffee"), LOCATIONS.some((e) => e.id === sel.location) || (sel.location = "average"), RUN_LENGTHS.some((e) => e.id === sel.length) || (sel.length = "standard");
var VA = null, portraits = [];
function renderPortraits() {
  if (portraits.length) return;
  let size = 160, rt2 = new THREE7.WebGLRenderTarget(size, size, { samples: 4 });
  rt2.texture.colorSpace = THREE7.SRGBColorSpace;
  let scene = new THREE7.Scene();
  scene.background = new THREE7.Color("#2a3642"), scene.add(new THREE7.HemisphereLight("#ffffff", "#55606a", 1.6));
  let key = new THREE7.DirectionalLight("#fff4e6", 2.4);
  key.position.set(1.5, 2.5, 3), scene.add(key);
  let cam2 = new THREE7.PerspectiveCamera(30, 1, 0.1, 20);
  cam2.position.set(0.25, 1.62, 1.55), cam2.lookAt(0, 1.52, 0);
  let buf = new Uint8Array(size * size * 4), cv = document.createElement("canvas");
  cv.width = cv.height = size;
  let g = cv.getContext("2d");
  for (let look of PRESET_LOOKS) {
    let p = new Person({ ...look, height: 1 });
    p.place(0, 0, 0.25), p.animate(0.016, 0, () => 0), scene.add(p.root), renderer.setRenderTarget(rt2), renderer.render(scene, cam2), renderer.readRenderTargetPixels(rt2, 0, 0, size, size, buf);
    let img = g.createImageData(size, size);
    for (let y = 0; y < size; y++) img.data.set(buf.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    g.putImageData(img, 0, 0), portraits.push(cv.toDataURL("image/png")), scene.remove(p.root);
  }
  renderer.setRenderTarget(null), rt2.dispose();
}
function showSetup() {
  mode = "setup", closing = false, busy = null, pending = null, cam.focus = null, cam.orbit = true, cam.pitch = 0.3, cam.dist = 9.5, cam.target.set(1.2, 1.7, 2.4), exitPointerLock();
  for (let id of ["hud", "tasks", "help", "prompt", "slate", "minimap", "crosshair", "lockHint"]) $2(id).hidden = true;
  closeMap(), view === "first" && (view = "third", resize()), previewKey = "", setupView = "home", setupStep = 0, dailyMode = false, renderSetup();
}
function rebuildPreview(biz = sel.business, loc = sel.location, name = sel.name || "") {
  let key = `${biz}|${loc}|${name}`;
  if (key === previewKey && world) return;
  previewKey = key, buildWorld(biz, loc, name), player = null, placePreviewOwner(), world.setTime(0.3), world.setSeason(3);
  for (let i = 0; i < 8; i++) spawnPed(true);
}
function placePreviewOwner() {
  VA && removePerson(VA), VA = addPerson(new Person(sel.look)), VA.place(1.6, 2.5, 0.35);
}
function renderSetup() {
  let el = $2("setup");
  if (setupView !== "wizard") return renderHome(el);
  let dd = dailyMode && dailyOf();
  renderPortraits(), dd ? rebuildPreview(dd.business, dd.location, sel.name || "") : wizPicked.biz && rebuildPreview();
  el.innerHTML = setupHtml(sel, !!loadSave(), portraits, PRESET_LOOKS, { skins: SKINS, hairs: HAIRS, outfits: OUTFITS, styles: STYLES }), el.hidden = false;
  let persist = () => store.set(PREF_KEY, JSON.stringify(sel)), rerender = (rebuild) => {
    persist(), rebuild && rebuildPreview(), renderSetup();
  }, relook = () => {
    persist(), placePreviewOwner(), renderSetup();
  };
  el.querySelectorAll("[data-biz]").forEach((b) => b.addEventListener("click", () => {
    sel.business = b.dataset.biz, wizPicked.biz = true, rerender(true);
  })), el.querySelectorAll("[data-loc]").forEach((b) => b.addEventListener("click", () => {
    sel.location = b.dataset.loc, wizPicked.loc = true, rerender(true);
  })), el.querySelectorAll("[data-len]").forEach((b) => b.addEventListener("click", () => {
    sel.length = b.dataset.len, wizPicked.len = true, rerender(false);
  })), el.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
    sel.look = { ...PRESET_LOOKS[Number(b.dataset.preset)] }, relook();
  })), el.querySelectorAll("[data-skin]").forEach((b) => b.addEventListener("click", () => {
    sel.look = { ...sel.look, skin: b.dataset.skin }, relook();
  })), el.querySelectorAll("[data-hair]").forEach((b) => b.addEventListener("click", () => {
    sel.look = { ...sel.look, hair: b.dataset.hair }, relook();
  })), el.querySelectorAll("[data-haircolor]").forEach((b) => b.addEventListener("click", () => {
    sel.look = { ...sel.look, hairColor: b.dataset.haircolor }, relook();
  })), el.querySelectorAll("[data-outfit]").forEach((b) => b.addEventListener("click", () => {
    sel.look = {
      ...sel.look,
      clothes: b.dataset.outfit,
      pants: PANTS[OUTFITS.indexOf(b.dataset.outfit) % PANTS.length]
    }, relook();
  }));
  let step = (to) => {
    setupStep = Math.max(0, Math.min(SETUP_STEPS.length - 1, to)), renderSetup();
  };
  $2("wizBack")?.addEventListener("click", () => dailyMode || setupStep === 0 ? (setupView = "home", dailyMode = false, setupStep = 0, renderSetup()) : step(setupStep - 1));
  $2("wizNext")?.addEventListener("click", () => step(setupStep + 1));
  $2("tuneOpen")?.addEventListener("click", () => (tuneOpen = true, renderSetup()));
  let nameIn = $2("ownerName"), startBtn = $2("startRun"), check = () => {
    if (!nameIn || !startBtn) return;
    let ok = nameIn.value.trim().length > 0;
    startBtn.disabled = !ok || !dailyMode && !freeSlot(), $2("nameHint").hidden = ok;
  };
  nameIn && !nameIn.value && nameIn.focus();
  check(), nameIn?.addEventListener("input", check), nameIn?.addEventListener("change", () => {
    sel.name = nameIn.value.trim(), persist(), world?.setShopName(shopNameFor(sel.business, sel.name));
  }), startBtn?.addEventListener("click", () => {
    if (sel.name = nameIn.value.trim(), !sel.name) {
      nameIn.focus();
      return;
    }
    if (persist(), dailyMode) return startDaily();
    let slot = freeSlot();
    if (!slot) return;
    let avatar = { skin: 0, hair: 0, hairColor: 0, look: { ...sel.look } };
    runId = newRunId();
    let len = runLengthOf(sel.length);
    track("start", {
      business: sel.business, location: sel.location, length: sel.length,
      months: len.months, minutes: len.minutes,
      w: window.innerWidth, h: window.innerHeight,
      touch: matchMedia("(pointer: coarse)").matches
    });
    beginPlay(), startRunWith({ ...applyCarry(freshState(sel.business, sel.location, sel.name, avatar, sel.length)), runId, slot }, true);
  });
}
function startRunWith(e, t) {
  let o = null;
  if (!t) {
    let a = Ki(e);
    a.monthsPassed > 0 && (o = a.state.awayRecap, e = { ...a.state, awayRecap: null });
  }
  let seeded = e.seed == null;
  seeded && (e = { ...e, seed: newSeed() });
  let minted = !e.runId;
  minted && (e = { ...e, runId: newRunId() }), runId = e.runId;
  // Write a freshly minted id out now. Left to the next autosave, a player who
  // resumes and closes straight away would come back as a second run.
  state = e, o && (e.gameOver ? dropSave(e) : save()), (minted || seeded) && !o && !e.gameOver && save(), $2("setup").hidden = true;
  let A = $2("fade");
  $2("fadeText").textContent = t ? "Opening day" : "Back to work", A.classList.add("on"), setTimeout(() => {
    mode = "play", seatScene = null, closeRequested = false, buildWorld(e.business, e.location, e.ownerName), VA = null, cam.orbit = false, cam.pitch = PLAY_VIEW.pitch, cam.dist = PLAY_VIEW.dist, cam.yaw = PLAY_VIEW.yaw, curDist = PLAY_VIEW.dist, curPitch = PLAY_VIEW.pitch, player = addPerson(new Person(ownerLook(e))), player.speed = WALK, player.place(0, 2.7, Math.PI), cam.target.set(0, 1, 2.7), curDist = cam.dist, curPitch = cam.pitch;
    for (let a = 0; a < pedCap() * 0.7; a++) spawnPed(true);
    if ($2("hud").hidden = false, $2("tasks").hidden = false, window.innerWidth < 640 && ($2("tasks").classList.add("min"), $2("tasksToggle").textContent = "Show", $2("tasksToggle").setAttribute("aria-expanded", "false")), $2("minimap").hidden = window.innerWidth < 700, Yo(view), df(), state.gameOver) {
      A.classList.remove("on"), o && toast(o), showEnd();
      return;
    }
    startMonth(true), o && openPanel("While you were away", ml(o)).querySelector("#awayGo")?.addEventListener("click", () => {
      sfx("tap"), closePanel();
    }), t && setTimeout(() => {
      Sf() || ($2("help").hidden = false, $2("btnHelp").setAttribute("aria-expanded", "true"), $2("btnGfx").textContent = `Graphics: ${gfx === "high" ? "High" : "Fast"}`, setTimeout(() => $2("help").hidden = true, 14e3));
    }, 400), A.classList.remove("on"), canvas2.focus({ preventScroll: true });
  }, 650);
}
async function boot(data) {
  resize();
  try {
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
  } catch {
  }
  $2("loading").hidden = true, frame();
  let hot2 = data;
  hot2?.state && !hot2.state.gameOver ? startRunWith(hot2.state, false) : showSetup();
}
window.claude?.hot?.snapshot?.(() => ({ state: mode === "play" ? state : null })), window.__maxDt && (window.__bizsimDrs = zo, window.__bizsimMl = K, window.__bizsimView = () => ({ view, heading: fpYaw, look: fpPitch }), window.__bizsimSet = (e) => (state = { ...state, ...e }, refreshHud(state), applyWorldState(), state), window.__bizsimTut = () => ({ on: F.on, i: F.i, id: Bt[F.i]?.id }), window.__bizsimDrsTick = rr, window.__bizsimRenderer = renderer, window.__bizsim = {
  player: () => player,
  state: () => state,
  world: () => world,
  cam,
  camera,
  setView: Yo,
  travelTo,
  openMap: openMap2,
  cars: () => cars,
  gfx: () => gfx,
  soundsLoaded: Hl,
  walker: (e, t, o, A) => {
  let a = addPerson(new Person(randomLook()));
  return a.place(e, t, 0), a.speed = 1.3, a.walkTo([{ x: o, z: A }]), a;
},
  addActive: (e) => {
  state && (state.activeMs = (state.activeMs || 0) + e);
},
  tod: (e) => {
  previewOwner = e;
}
});
var hot = window.claude?.hot;
hot?.ready ? hot.ready((d) => boot(d)) : boot(hot?.data ?? null);
var GRADE_BANDS = [["D", 0], ["C", 6e4], ["B", 16e4], ["A", 4e5], ["S", 7e5]], GRADE_LADDER = GRADE_BANDS, RENOVATE_AP = 4, PRODUCT_AP = 3, SEASONAL_TRADES = { restaurant: 1, coffee: 1, bakery: 1 };
function Vr(e) {
  let t = Math.abs(e), o = e < 0 ? "-" : "", A = (a) => a.replace(/\.0$/, "");
  return t >= 1e6 ? `${o}$${A((t / 1e6).toFixed(t >= 1e7 ? 0 : 1))}M` : t >= 1e4 ? `${o}$${A((t / 1e3).toFixed(t >= 1e5 ? 0 : 1))}k` : money(e);
}
function Zr(e, t) {
  for (let [o, A] of gradeLadder(t)) if (e < A) return { grade: o, at: A };
  return null;
}
function mf(e, t) {
  let o = 0;
  for (let [, A] of gradeLadder(t)) e >= A && (o = A);
  return o;
}
function $r(e, t) {
  return `<div class="g-ladder">${gradeLadder(t).map(([t2, o]) => `<div class="${t2 === e ? "you" : ""}"><b>${t2}</b><small>${o ? Vr(o) + "+" : "start"}</small>${t2 === "S" ? "<em>franchise material</em>" : t2 === e ? "<em>you are here</em>" : ""}</div>`).join("")}</div>`;
}
function Pf(e) {
  let t = $2("bizValue"), o = $2("bizGrade");
  if (!t || !o || !e) return;
  let A = scoreGame(e);
  t.textContent = Vr(A.valuation), o.textContent = A.grade, o.dataset.g = A.grade;
}
var growPanelState = { open: false };
function growHtml() {
  let e = state, t = businessOf(e.business), o = scoreGame(e), A = Zr(o.valuation, e), a = mf(o.valuation, e), s = A ? Math.max(3, Math.min(100, (o.valuation - a) / (A.at - a) * 100)) : 100, r = Math.round(t.renovationCost * e.macro.cpi), n = Math.round(t.productLineCost * e.macro.cpi), i = !!SEASONAL_TRADES[e.business], l = e.storeTier >= MAX_STORE_TIER ? null : e.storeTier + 1, u = e.renovationMonthsLeft > 0 ? `Under construction: ${e.renovationMonthsLeft} month${e.renovationMonthsLeft > 1 ? "s" : ""} to go` : l ? e.cash < r ? `Need ${money(r)} cash` : e.ap < RENOVATE_AP ? `Need ${RENOVATE_AP} AP (work the shop to earn AP)` : canSpendEnergy(e, GROWTH_ENERGY.renovate).ok ? "" : canSpendEnergy(e, GROWTH_ENERGY.renovate).why : "Fully renovated", f = e.productLines >= MAX_PRODUCT_LINES ? "Menu is full" : e.cash < n ? `Need ${money(n)} cash` : e.ap < PRODUCT_AP ? `Need ${PRODUCT_AP} AP (work the shop to earn AP)` : canSpendEnergy(e, GROWTH_ENERGY.product).ok ? "" : canSpendEnergy(e, GROWTH_ENERGY.product).why, g = (MARKETING_TIERS.find((h) => h.id === e.marketingTier) || {}).name || "None", c = l === 2 ? i ? "an outdoor patio with tables your customers will use" : "outdoor benches and planters" : l === 3 ? "more outdoor seating, planters and string lights" : "", v = Math.round(TIER_CAPACITY_MULT[e.storeTier - 1] * 100), m = l ? Math.round(TIER_CAPACITY_MULT[l - 1] * 100) : 0, P = e.milestones || [];
  return `
  <div class="g-head">
    <div class="g-val"><span class="lbl">Business value</span><b class="num">${money(o.valuation)}</b><span class="gchip" data-g="${o.grade}">${o.grade}</span></div>
    <span class="meter g-meter"><i style="width:${s.toFixed(0)}%"></i></span>
    <p class="note">${A ? `Next: <b>grade ${A.grade}</b> at ${money(A.at)}.` : "Top grade reached. Investors are calling."} Your value grows with <b>monthly profit</b> (boosted by <b>reputation</b>), plus cash, shop size and loyal regulars, minus loans.</p>
    ${$r(o.grade, e)}
  </div>
  <h3 class="sec-h">Ways to grow</h3>
  <div class="g-rows">
    <div class="g-row"><div><b>Bigger shop</b> <span class="pill">Tier ${e.storeTier} of ${MAX_STORE_TIER}</span>
      <small>${l ? `Room for ${Math.round((m / v - 1) * 100)}% more customers, more seating inside, plus ${c}. ${money(r)} + ${RENOVATE_AP} AP + ${GROWTH_ENERGY.renovate} energy. <b>You close for ${RENO_MONTHS} months</b> \u2014 no sales at all, rent still due, and only a skeleton crew on the payroll.` : "Your shop is as big as it gets on this street."}</small></div>
      <button class="primary g-btn" id="gReno" type="button" ${u ? "disabled" : ""}>Renovate</button>${u ? `<em>${esc(u)}</em>` : ""}</div>
    <div class="g-row"><div><b>New menu item</b> <span class="pill">${e.productLines} of ${MAX_PRODUCT_LINES}</span>
      <small>Every sale earns about 6% more and regulars get excited. It shows up on your menu board with a star. ${money(n)} + ${PRODUCT_AP} AP + ${GROWTH_ENERGY.product} energy.</small></div>
      <button class="primary g-btn" id="gMenu" type="button" ${f ? "disabled" : ""}>Launch</button>${f ? `<em>${esc(f)}</em>` : ""}</div>
    <div class="g-row"><div><b>Advertising</b> <span class="pill">Now: ${esc(g)}</span>
      <small>More people walk in. Signs and banners go up outside your shop. ${ADS_AP} AP + ${GROWTH_ENERGY.ads} energy to book, plus a monthly cost.</small></div>
      <button class="secondary g-btn" id="gAds" type="button">Book ads</button></div>
    <div class="g-row"><div><b>Bank loan</b> <span class="pill">Owed: ${money(e.loan)}</span>
      <small>Borrow to grow faster, then pay it down. Loans lower your value until they're repaid. ${LOAN_AP} AP + ${GROWTH_ENERGY.loan} energy to borrow.</small></div>
      <button class="secondary g-btn" id="gBank" type="button">Visit the bank</button></div>
    <div class="g-row"><div><b>Reputation</b> <span class="pill">${Math.round(e.reputation)} / 100</span>
      <small>Good decisions, a clean shop and happy staff raise it. Higher reputation brings more customers and multiplies your value.</small></div>
      <span class="meter g-meter small"><i style="width:${Math.round(e.reputation)}%"></i></span></div>
  </div>
  <h3 class="sec-h">Milestones <span class="g-sub">+1 AP each</span></h3>
  <ul class="g-ms">${Ja.map((h) => `<li class="${P.includes(h.id) ? "done" : ""}"><i></i>${esc(h.label)}</li>`).join("")}</ul>
  <p class="note">Coming later: franchise into one of the empty storefronts on your street.</p>`;
}
function openGrowPanel() {
  if (!state || !world || mode !== "play" || dialogOpen || closing || traveling) return;
  exitPointerLock(), mapOpen && closeMap();
  let e = () => {
    let t = openPanel("Grow your business", growHtml(), () => {
      growPanelState.open = false;
    });
    growPanelState.open = true, t.classList.add("g-panel"), t.querySelector("#gReno")?.addEventListener("click", () => {
      let o = renovate(state);
      let en3 = canSpendEnergy(state, GROWTH_ENERGY.renovate);
      if (!en3.ok) return toast(en3.why, "bad"), void sfx("bad", 0.4);
      o === state || state.ap < RENOVATE_AP || (state = spendEnergy({ ...o, ap: state.ap - RENOVATE_AP }, GROWTH_ENERGY.renovate), toast(`Renovation started. Closed for ${RENO_MONTHS} months, then a bigger shop.`, "good"), sfx("cash"), refreshHud(state), save(), applyWorldState(), e());
    }), t.querySelector("#gMenu")?.addEventListener("click", () => {
      let o = launchProductLine(state);
      let en4 = canSpendEnergy(state, GROWTH_ENERGY.product);
      if (!en4.ok) return toast(en4.why, "bad"), void sfx("bad", 0.4);
      o === state || state.ap < PRODUCT_AP || (state = spendEnergy({ ...o, ap: state.ap - PRODUCT_AP }, GROWTH_ENERGY.product), toast("New item on the menu. Look for the star on your menu board.", "good"), sfx("cash"), refreshHud(state), save(), applyWorldState(), e());
    }), t.querySelector("#gAds")?.addEventListener("click", () => {
      growPanelState.open = false, openAds();
    }), t.querySelector("#gBank")?.addEventListener("click", () => {
      growPanelState.open = false, openBank();
    });
  };
  e();
}
var Ja = [
  {
    id: "profit",
    label: "Turn a profit for a month",
    test: (e) => e.history.some((t) => t.profit > 0)
  },
  { id: "menu", label: "Add a new menu item", test: (e) => e.productLines >= 1 },
  { id: "ads", label: "Run your first ad", test: (e) => e.marketingTier !== "none" },
  { id: "rep65", label: "Reach 65 reputation", test: (e) => e.reputation >= 65 },
  { id: "tier2", label: "Open your patio (shop tier 2)", test: (e) => e.storeTier >= 2 },
  {
    id: "gradeC",
    label: "Business worth $60k (grade C)",
    test: (e) => scoreGame(e).valuation >= 6e4
  },
  {
    id: "gradeB",
    label: "Business worth $160k (grade B)",
    test: (e) => scoreGame(e).valuation >= 16e4
  },
  { id: "tier3", label: "Full renovation (shop tier 3)", test: (e) => e.storeTier >= 3 },
  {
    id: "gradeA",
    label: "Business worth $400k (grade A)",
    test: (e) => scoreGame(e).valuation >= 4e5
  },
  {
    id: "gradeS",
    label: "Franchise material (grade S, $700k)",
    test: (e) => scoreGame(e).valuation >= 7e5
  }
];
function Cf() {
  if (!state || mode !== "play" || closing || state.gameOver) return;
  let e = state.milestones || [], t = Ja.filter((o) => !e.includes(o.id) && o.test(state));
  if (t.length) {
    state = {
      ...state,
      milestones: [...e, ...t.map((o) => o.id)],
      ap: Math.min(AP_CAP, state.ap + t.length)
    };
    for (let o of t) toast(`Milestone: ${o.label} \xB7 +1 AP`, "good");
    sfx("good"), refreshHud(state), save(), growPanelState.open && $2("panel")?.querySelector(".g-ms") && ($2("panel").querySelector(".g-ms").outerHTML = `<ul class="g-ms">${Ja.map((o) => `<li class="${(state.milestones || []).includes(o.id) ? "done" : ""}"><i></i>${esc(o.label)}</li>`).join("")}</ul>`);
  }
}
var be = { month: null, value: null, grade: null, pending: null };
function Qf() {
  if (state) {
    if (be.month === null || state.month < be.month) {
      let e = scoreGame(state);
      be.month = state.month, be.value = e.valuation, be.grade = e.grade;
      return;
    }
    if (state.month > be.month) {
      let e = scoreGame(state);
      be.pending = {
        value: e.valuation,
        delta: e.valuation - be.value,
        grade: e.grade,
        up: GRADE_LADDER.findIndex((t) => t[0] === e.grade) > GRADE_LADDER.findIndex((t) => t[0] === be.grade)
      }, be.month = state.month, be.value = e.valuation, be.grade = e.grade;
    } else if (!closing) {
      let e = scoreGame(state);
      be.value = e.valuation, be.grade = e.grade;
    }
    if (be.pending && mode === "play" && !closing && !panelOpen && !dialogOpen && !traveling) {
      let e = be.pending;
      be.pending = null, toast(`Business value ${money(e.value)} (${e.delta >= 0 ? "up" : "down"} ${money(Math.abs(e.delta))} this month)`, e.delta >= 0 ? "good" : "bad"), e.up && (toast(`Grade up! You're running a grade ${e.grade} business now.`, "good"), sfx("good"));
    }
  }
}
var Me = { world: null, tier: 0, adsKey: "", adsGroup: null };
function _r(e, t, o, A, a) {
  let s = mat("#6b4a33", 0.7), r = mat("#2f3236", 0.5, 0.4), n = new THREE7.Group();
  n.position.set(o, 0, A), n.rotation.y = a, t.add(n), e.box(0.4, 0.05, 0.4, s, 0, 0.42, 0, n), e.box(0.4, 0.42, 0.05, s, 0, 0.47, -0.18, n), e.cyl(0.025, 0.03, 0.42, r, 0, 0, 0, n, 8);
}
function bf(e, t, o, A) {
  let a = mat("#2f3236", 0.5, 0.4), s = mat("#efe9dc", 0.45);
  e.cyl(0.04, 0.05, 0.72, a, o, 0, A, t, 10), e.cyl(0.32, 0.32, 0.04, s, o, 0.72, A, t, 22), e.cyl(0.22, 0.22, 0.03, a, o, 0, A, t, 16);
  let r = e.cyl(0.035, 0.03, 0.08, mat("#f7f3ea", 0.4), o + 0.1, 0.76, A - 0.04, t, 10);
  r.castShadow = false;
}
function Ef(e, t, o, A) {
  let a = mat("#7a5636", 0.7), s = mat("#2f3236", 0.5, 0.4);
  e.box(1.4, 0.07, 0.42, a, o, 0.42, A, t), e.box(1.4, 0.36, 0.06, a, o, 0.5, A - 0.2, t);
  for (let r of [-0.6, 0.6]) e.box(0.06, 0.42, 0.38, s, o + r, 0, A, t);
}
function en(e, t, o, A, a = 0.9) {
  e.box(a, 0.42, 0.42, mat("#3d4a3c", 0.8), o, 0, A, t);
  let s = mat("#4f8a3c", 0.8), r = [mat("#e86a5a", 0.6), mat("#f2c14e", 0.6), mat("#f4f1ea", 0.6)];
  for (let n = 0; n < 4; n++) {
    let i = o - a / 2 + 0.14 + n * (a - 0.28) / 3, l = new THREE7.Mesh(new THREE7.IcosahedronGeometry(0.16, 0), s);
    l.position.set(i, 0.52, A), l.scale.set(1, 0.8, 1), l.castShadow = true, t.add(l);
    let u = new THREE7.Mesh(new THREE7.SphereGeometry(0.06, 8, 6), r[n % 3]);
    u.position.set(i + 0.05, 0.66, A + 0.06), t.add(u);
  }
}
function Mf(e, t) {
  let o = new THREE7.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd36b", emissiveIntensity: 1.6, roughness: 0.4 }), A = mat("#222222", 0.6);
  for (let a = 0; a <= 26; a++) {
    let s = a / 26, r = -6.6 + s * 13.2, n = 2.42 - Math.abs(Math.sin(s * Math.PI * 2)) * 0.22, i = new THREE7.Mesh(new THREE7.SphereGeometry(0.05, 8, 6), o);
    if (i.position.set(r, n, 1.95), i.castShadow = false, t.add(i), a < 26) {
      let l = -6.6 + (a + 1) / 26 * 13.2, u = 2.42 - Math.abs(Math.sin((a + 1) / 26 * Math.PI * 2)) * 0.22, f = Math.hypot(l - r, u - n), g = new THREE7.Mesh(new THREE7.BoxGeometry(f, 0.012, 0.012), A);
      g.position.set((r + l) / 2, (n + u) / 2 + 0.05, 1.95), g.rotation.z = Math.atan2(u - n, l - r), g.castShadow = false, t.add(g);
    }
  }
}
// What the renovation actually buys you, inside, where you work. Tier 1 is a
// half-empty room; tier 2 fills the window and the floor; tier 3 adds a
// communal table and lights the room properly.
function stool(w, g, x, z, h) {
  let seat = mat("#6b4a33", 0.7), leg = mat("#2f3236", 0.5, 0.4), n = new THREE7.Group();
  n.position.set(x, 0, z), n.rotation.y = h, g.add(n), w.cyl(0.19, 0.17, 0.05, seat, 0, 0.66, 0, n, 14), w.cyl(0.03, 0.04, 0.66, leg, 0, 0, 0, n, 8), w.cyl(0.16, 0.16, 0.025, leg, 0, 0.02, 0, n, 12), w.cyl(0.13, 0.13, 0.02, leg, 0, 0.26, 0, n, 10);
}
function pendant(w, g, x, z, y = 2.95) {
  let bulb = new THREE7.MeshStandardMaterial({ color: "#fff2d0", emissive: "#ffcc80", emissiveIntensity: 1.3, roughness: 0.4 });
  w.cyl(0.008, 0.008, y - 1.9, mat("#222", 0.5), x, 1.9, z, g, 4);
  let shade = new THREE7.Mesh(new THREE7.ConeGeometry(0.2, 0.22, 16, 1, true), new THREE7.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.5, metalness: 0.5, side: THREE7.DoubleSide }));
  shade.position.set(x, 1.82, z), g.add(shade);
  let b = new THREE7.Mesh(new THREE7.SphereGeometry(0.055, 10, 8), bulb);
  b.position.set(x, 1.74, z), g.add(b);
}
// Seats added after the world is built have to be registered, once, or the
// customers will not know they exist.
function solidHere(w, x0, z0, x1, z1) {
  let b = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) };
  w.colliders.push(b), w.nav?.addBox?.(b, 0.15);
}
function addSeat(w, x, z, h, y, ax, az) {
  w.seats.push({ x, z, h, y, sit: true, taken: false, approach: { x: ax, z: az } });
}
function shopInside(w, tier, biz) {
  if (Me.inside && (Me.inside.removeFromParent(), Me.inside = null), tier < 2) return;
  let g = new THREE7.Group();
  w.scene.add(g), Me.inside = g;
  let seated = biz === "restaurant" || biz === "coffee" || biz === "bakery",
    bar = mat("#7a5636", 0.7), steel = mat("#2f3236", 0.5, 0.4),
    key = (k) => Me.insideSeats.has(k) ? false : (Me.insideSeats.add(k), true);
  // a counter in the window, both sides of the door, facing the street
  for (let [x0, x1] of [[-6, -1.5], [1.5, 5.6]]) {
    let cx = (x0 + x1) / 2, cw = x1 - x0;
    // a solid base, not a plank on legs: it has to read as cabinetry
    w.box(cw - 0.12, 0.95, 0.34, mat("#5d4228", 0.85), cx, 0, 0.52, g);
    w.box(cw, 0.08, 0.46, mat("#caa876", 0.5), cx, 0.95, 0.5, g);
    w.box(cw - 0.12, 0.06, 0.36, mat("#4a3420", 0.8), cx, 0.1, 0.52, g, false);
    for (let bx of [x0 + 0.3, cx, x1 - 0.3]) w.box(0.05, 0.16, 0.3, steel, bx, 0.6, 0.36, g, false);
    let n = Math.max(2, Math.round(cw / 1.1));
    for (let i = 0; i < n; i++) {
      let sx = x0 + 0.45 + i * (cw - 0.9) / (n - 1);
      stool(w, g, sx, 0.04, Math.PI), key(`bar${sx.toFixed(2)}`) && addSeat(w, sx, 0.04, Math.PI, 0.66, sx, -0.62);
    }
    solidHere(w, x0, 0.28, x1, 0.72);
  }
  // the floor gets the tables it was always big enough for
  let adds = seated ? tier >= 3 ? [[-0.9, -4.5], [-0.9, -2.1]] : [[-0.9, -3.3]] : [];
  for (let [x, z] of adds) {
    bf(w, g, x, z), _r(w, g, x - 0.78, z, Math.PI / 2), _r(w, g, x + 0.78, z, -Math.PI / 2);
    solidHere(w, x - 0.4, z - 0.4, x + 0.4, z + 0.4);
    key(`t${x},${z}`) && (addSeat(w, x - 0.72, z, Math.PI / 2, 0.47, x - 1.4, z), addSeat(w, x + 0.72, z, -Math.PI / 2, 0.47, x + 1.4, z));
    pendant(w, g, x, z);
  }
  if (tier >= 3 && seated) {
    // a run of banquette down the left window: the middle of the room has to
    // stay clear, it is the way through to the back.
    let z = -1.2, pad = mat("#7a3f3a", 0.85), frame = mat("#5d4228", 0.85);
    w.box(2.7, 0.42, 0.5, frame, -4.65, 0, z, g), w.box(2.7, 0.12, 0.5, pad, -4.65, 0.42, z, g, false), w.box(2.7, 0.62, 0.14, pad, -4.65, 0.54, z - 0.18, g, false);
    solidHere(w, -6, z - 0.3, -3.3, z + 0.28);
    for (let tx of [-5.45, -3.85]) {
      bf(w, g, tx, z + 0.62), solidHere(w, tx - 0.36, z + 0.26, tx + 0.36, z + 0.98);
      _r(w, g, tx, z + 1.42, Math.PI);
      key(`bq${tx}`) && (addSeat(w, tx, z + 0.1, 0, 0.54, tx, z + 1.9), addSeat(w, tx, z + 1.3, Math.PI, 0.47, tx, z + 2));
      pendant(w, g, tx, z + 0.62);
    }
  }
  if (!seated) {
    // standing trades get the room worked harder instead of seated
    let shelf = mat("#dfe3e6", 0.6, 0.2), tins = ["#d94a3a", "#f0c23c", "#3d8fd6", "#4caf6a", "#ffffff", "#ff8a3d"];
    if (biz === "convenience") for (let x of tier >= 3 ? [0.2, -1.6] : [0.2]) {
      w.box(0.7, 1.55, 3.4, shelf, x, 0, -3.2, g), solidHere(w, x - 0.35, -4.9, x + 0.35, -1.5);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) for (let o2 of [-0.36, 0.36]) w.box(0.08, 0.3, 0.4, mat(tins[(i + r * 2 + (o2 > 0 ? 3 : 0)) % tins.length], 0.6), x + o2, 0.2 + r * 0.48, -4.6 + i * 0.55, g, false);
      pendant(w, g, x, -3.2, 3.1);
    }
    if (biz === "barber") for (let z of tier >= 3 ? [-6.6, 0.9] : [0.9]) {
      Ef(w, g, 3.4, z), solidHere(w, 2.6, z - 0.3, 4.2, z + 0.3);
      for (let sx of [2.95, 3.85]) key(`w${sx},${z}`) && addSeat(w, sx, z, 0, 0.47, sx, z + 0.75);
      pendant(w, g, 3.4, z);
    }
  }
  batch(g);
}
function yf(e, t, o) {
  let A = !!SEASONAL_TRADES[o], a = t >= 3 ? [-4.4, -2.6, 2.6, 4.4] : [-4.4, 4.4], s = new THREE7.Group();
  Me.patio && (Me.patio.removeFromParent(), Me.patio = null), e.scene.add(s);
  for (let r of a) A ? (bf(e, s, r, 1.45), _r(e, s, r - 0.55, 1.45, Math.PI / 2), _r(e, s, r + 0.55, 1.45, -Math.PI / 2)) : Ef(e, s, r, 1.38);
  t >= 3 && (en(e, s, -5.85, 1.35, 0.7), en(e, s, 5.85, 1.35, 0.7), Mf(e, s)), batch(s), Me.patio = s;
  for (let r of a) {
    if (Me.seated.has(r)) continue;
    Me.seated.add(r);
    let n = A ? { x0: r - 0.85, z0: 1.12, x1: r + 0.85, z1: 1.72 } : { x0: r - 0.72, z0: 1.12, x1: r + 0.72, z1: 1.62 };
    if (e.colliders.push(n), e.nav?.addBox?.(n, 0.15), A) for (let [i, l] of [[r - 0.55, Math.PI / 2], [r + 0.55, -Math.PI / 2]]) e.seats.push({ x: i, z: 1.45, h: l, y: 0.45, sit: true, taken: false, approach: { x: i, z: 2.05 } });
    else for (let i of [r - 0.35, r + 0.35]) e.seats.push({ x: i, z: 1.4, h: 0, y: 0.45, sit: true, taken: false, approach: { x: i, z: 2.05 } });
  }
}
function xf(e, t, o) {
  if (Me.adsGroup && (Me.adsGroup.removeFromParent(), Me.adsGroup = null), !t || t === "none") return;
  let A = new THREE7.Group();
  e.scene.add(A), Me.adsGroup = A;
  let a = {
    coffee: ["FRESH", "coffee + pastries"],
    bakery: ["FRESH", "baked every morning"],
    restaurant: ["TONIGHT", "chef's specials"],
    convenience: ["OPEN", "late every day"],
    barber: ["WALK-INS", "welcome today"]
  }[o] || ["OPEN", "come on in"], s = mat("#3a2a1e", 0.7), r = new THREE7.MeshStandardMaterial({ map: paperTexture(a[0], a[1]), roughness: 0.85 }), n = new THREE7.Group();
  n.position.set(-1.45, 0, 1.5), n.rotation.y = 0.35, A.add(n);
  for (let i of [1, -1]) {
    let l = new THREE7.Group();
    l.rotation.x = i * 0.16, l.position.z = i * 0.07, n.add(l), e.box(0.62, 0.95, 0.04, s, 0, 0, 0, l);
    let u = new THREE7.Mesh(new THREE7.PlaneGeometry(0.52, 0.72), r);
    u.position.set(0, 0.52, i * 0.025), i < 0 && (u.rotation.y = Math.PI), l.add(u);
  }
  if (t === "campaign") {
    let i = new THREE7.MeshStandardMaterial({ map: paperTexture(a[0], a[1]), roughness: 0.9 }), l = mat("#2f3236", 0.5, 0.4);
    for (let u of [-6.78, 6.78]) {
      let f = new THREE7.Mesh(new THREE7.PlaneGeometry(0.5, 1.05), i);
      f.position.set(u, 1.75, 1.13), A.add(f), e.box(0.6, 0.03, 0.05, l, u, 2.28, 1.12, A, false);
    }
  }
}
function kf() {
  if (!world || !state) return;
  Me.world !== world && (Me = {
    world,
    tier: 1,
    adsKey: "",
    adsGroup: null,
    patio: null,
    inside: null,
    seated: /* @__PURE__ */ new Set(),
    insideSeats: /* @__PURE__ */ new Set()
  });
  let e = state.storeTier || 1;
  e !== Me.tier && (e >= 2 && yf(world, e, state.business), shopInside(world, e, state.business), Me.tier = e);
  let t = `${state.marketingTier}|${state.business}`;
  t !== Me.adsKey && (xf(world, state.marketingTier, state.business), Me.adsKey = t);
}
var tn = "bizsim3d.tutorial", F = { on: false, i: 0, shown: 0, total: 0, snap: null, phase: 0, beacon: null, t: 0, wait: 0 };
function If() {
  try {
    return !!localStorage.getItem(tn);
  } catch {
    return false;
  }
}
function zf(e) {
  try {
    localStorage.setItem(tn, e);
  } catch {
  }
}
function Ka() {
  if (!state) return null;
  for (let e = 0; e < state.currentCards.length; e++) {
    if (state.completedCards.includes(e)) continue;
    let t = state.currentCards[e].speaker, o = t === "narrator" ? "manager" : t, A = cast.get(o);
    if (A) return { id: o, name: CAST[o]?.name ?? "them", p: A.p };
  }
  return null;
}
function Hf() {
  if (touchy) return "Drag to look around";
  let e = typeof K < "u" ? K.mode : "drag";
  return e === "lock" ? "Move the mouse to look around" : e === "free" ? "Push the mouse toward the sides of the screen to turn" : "Drag with the mouse to look around";
}
var Bt = [
  {
    id: "welcome",
    welcome: true,
    title: () => `Welcome to your ${businessOf(state.business).name.toLowerCase()}`,
    body: () => {
  let e = scoreGame(state);
  return `<p>You have <b>${money(state.cash)}</b>, an empty shop and <b>${state.maxMonths} months</b>. Your goal: make it <b>the most valuable business on the street</b>.</p>
      ${$r(e.grade, state)}
      <p class="c-loop"><span>1 \xB7 Handle the people who need you</span><span>2 \xB7 Work the shop to earn AP</span><span>3 \xB7 Spend on growth</span><span>4 \xB7 Close the month, watch your value climb</span></p>`;
},
    done: () => false
  },
  {
    id: "move",
    title: () => "Get your bearings",
    body: () => touchy ? `<p>${Hf()}, and tap anywhere on the street to walk there.</p>` : `<p>${Hf()}, and walk with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>. Hold <kbd>Shift</kbd> to run.</p>`,
    done: (e) => player && Math.hypot(player.x - e.x, player.z - e.z) > 3
  },
  {
    id: "talk",
    title: () => "Someone needs you",
    body: () => {
  let e = Ka();
  return touchy ? e ? `<p>People with an orange <b>!</b> need a decision from you. Tap <b>${esc(e.name)}</b> (follow the arrow) to walk over and talk.</p>` : "<p>Tap anyone with an orange <b>!</b> to walk over and talk.</p>" : e ? `<p>People with an orange <b>!</b> need a decision from you. Walk up to <b>${esc(e.name)}</b> (follow the arrow) and press <kbd>E</kbd>.</p>` : "<p>Walk up to anyone with an orange <b>!</b> and press <kbd>E</kbd>.</p>";
},
    target: () => Ka()?.p ?? null,
    skipIf: () => !Ka() && !dialogOpen && state.completedCards.length === F.base.completed,
    done: () => dialogOpen || state.completedCards.length > F.base.completed
  },
  {
    id: "decide",
    title: () => "Make the call",
    body: () => touchy ? "<p>Tap to hear them out, then tap your answer. Choices move your <b>cash</b>, <b>reputation</b> and <b>team</b>. There's rarely a perfect answer.</p>" : "<p>Press <kbd>Space</kbd> to hear them out, then pick an answer with <kbd>1</kbd>\u2013<kbd>3</kbd>. Choices move your <b>cash</b>, <b>reputation</b> and <b>team</b>. There's rarely a perfect answer.</p>",
    done: () => state.completedCards.length > F.base.completed && !dialogOpen,
    retreat: () => !dialogOpen && state.completedCards.length === F.base.completed
  },
  {
    id: "work",
    title: () => "Work the shop, earn AP",
    skippable: true,
    body: () => (touchy ? "<p>Tap the <b>register</b> inside (follow the arrow) to work a shift. Work earns" : "<p>Head inside to the <b>register</b> (follow the arrow) and press <kbd>E</kbd> to work a shift. Work earns") + " <b>Action Points (AP)</b>, shown up top. You spend AP to grow: ads, loans, renovations and new menu items. Work costs energy, so take breaks.</p>",
    target: () => world?.anchors?.register ? { x: world.anchors.register.x, z: world.anchors.register.z, y: 1.1 } : null,
    done: () => F.worked || state.month > F.base.month
  },
  {
    id: "books",
    title: () => "Know your numbers",
    skippable: true,
    body: () => `<p>${touchy ? "Tap <b>Books</b> up top" : "Press <kbd>B</kbd>"} to open your books: customers, sales, costs and profit. Close them when you're done.</p>`,
    done: () => F.sawBooks && !panelOpen
  },
  {
    id: "grow",
    title: () => "Plan your growth",
    body: () => `<p>${touchy ? "Tap <b>Grow</b> up top" : "Press <kbd>G</kbd> (or the Grow button)"} to see your growth plan: your business value, what each upgrade does and what it costs. Upgrades show up on your street: a patio, signs, banners and more customers.</p>`,
    done: () => F.sawGrow && !panelOpen
  },
  // "Meet your mentor": done once the player has asked the mentor something and closed its panel.
  // If the mentor script failed to start, the step passes by itself so nobody gets stuck.
  (() => {
    let baseline = null;
    return {
      id: "mentor",
      // On a site with no way to reach Claude (no server, not inside claude.ai) the mentor is hidden, so skip this step.
      skipIf: () => !(window.__bizsimMentor && window.__bizsimMentor.ready),
      title: () => "Meet your mentor",
      body: () => '<p>Stuck at any point? <b>Mentor</b> reads your numbers and tells you what to do next. Open it, ask <b>What should I do?</b>, then close it to continue. <button type="button" class="primary" data-mentor-open>Open the mentor</button></p>',
      done: () => {
        const m = window.__bizsimMentor;
        if (!m || !m.ready) { baseline = null; return true; }
        if (baseline === null) baseline = m.uses;
        if (m.uses > baseline && !m.open) { baseline = null; return true; }
        return false;
      }
    };
  })(),
  {
    id: "close",
    title: () => "Close the month",
    body: () => {
  let e = state.currentCards.length - state.completedCards.length;
  return `<p>${e ? `Handle the ${e} ${e === 1 ? "person" : "people"} left on your list, then see` : "Everyone's handled. See"} <b>Priya</b> in the office (follow the arrow) to close the month. You'll see your profit and your new business value.</p>`;
},
    target: () => cast.get("accountant")?.p ?? null,
    done: () => state.month > F.base.month
  },
  {
    id: "finish",
    final: true,
    title: () => "You've got the hang of it",
    body: () => {
  let e = scoreGame(state), t = Zr(e.valuation, state);
  return `<p>Your business is worth <b>${money(e.valuation)}</b> (grade <b>${e.grade}</b>).${t ? ` Reach ${money(t.at)} for grade ${t.grade}.` : ""} Repeat the loop each month, chase the milestones under ${touchy ? "<b>Grow</b>" : "<kbd>G</kbd>"}, and aim for an <b>A</b>. Stuck any time? Tap <b>Mentor</b>. You can replay this tutorial from the <b>?</b> menu.</p>`;
},
    done: () => false
  }
];
function Jo() {
  return {
    x: player ? player.x : 0,
    z: player ? player.z : 0,
    ap: state.ap,
    acts: state.activitiesDone?.length ?? 0,
    completed: state.completedCards.length,
    month: state.month,
    seen: false
  };
}
function An() {
  !state || !world || (F.on = true, F.i = 0, F.shown = 0, F.total = Bt.length - 2, F.snap = Jo(), F.base = Jo(), F.worked = false, F.sawBooks = false, F.sawGrow = false, F.acts = state.activitiesDone?.length ?? 0, F.wait = 0, $2("slate").hidden = true, $2("help").hidden = true, $2("btnHelp").setAttribute("aria-expanded", "false"), Wa(), exitPointerLock(), sfx("tap"));
}
function endTutorial(e = "done") {
  F.on = false, zf(e), $2("coach").hidden = true, $2("coach").className = "", Va(null), resumeIfIdle?.();
}
function tutorialStep() {
  if (!F.on) return;
  let e = Bt[F.i];
  if (e.final) return endTutorial("done");
  for (F.i++; F.i < Bt.length - 1 && Bt[F.i].skipIf?.(); ) F.i++, F.total--;
  F.i > 0 && F.i < Bt.length - 1 && F.shown++;
  F.snap = Jo(), Wa(), e.welcome && resumeIfIdle?.(), F.i > 1 && sfx("good", 0.35);
}
function Wa() {
  let e = Bt[F.i], t = $2("coach"), o = Math.max(F.shown, F.total);
  !e || !t || (t.className = e.welcome ? "welcome" : e.final ? "final" : "", $2("slate").hidden = true, t.innerHTML = `<div class="c-top"><span>${e.welcome ? "BizSim \xB7 how to play" : e.final ? "Tutorial complete" : `Step ${F.shown} of ${o}`}</span><button type="button" class="c-skip" id="coachSkip">${e.final ? "Close" : "Skip tutorial"}</button></div>
    <h4>${esc(e.title())}</h4>${e.body()}
    ${e.welcome ? `<div class="c-row"><button type="button" class="primary" id="coachGo">Show me how${touchy ? "" : " <kbd>Space</kbd>"}</button></div>` : e.final ? `<div class="c-row"><button type="button" class="primary" id="coachGo">Let's go${touchy ? "" : " <kbd>Space</kbd>"}</button><button type="button" class="secondary" id="coachGrow">Open my growth plan</button></div>` : e.skippable ? '<div class="c-row"><button type="button" class="c-skip" id="coachStep">Skip this step</button></div>' : ""}`, t.hidden = false, $2("coachSkip").onclick = () => endTutorial(e.final ? "done" : "skipped"), $2("coachGo") && ($2("coachGo").onclick = () => tutorialStep()), $2("coachStep") && ($2("coachStep").onclick = () => tutorialStep()), $2("coachGrow") && ($2("coachGrow").onclick = () => {
    endTutorial("done"), openGrowPanel();
  }));
}
function Va(e) {
  if (!e || !world) {
    F.beacon && (F.beacon.removeFromParent(), F.beacon = null);
    return;
  }
  if (!F.beacon || F.beacon.parent !== world.scene) {
    let n = new THREE7.Group(), i = new THREE7.MeshBasicMaterial({ color: "#ff8a3d", transparent: true, opacity: 0.95, depthTest: false }), l = new THREE7.Mesh(new THREE7.ConeGeometry(0.16, 0.34, 18), i);
    l.rotation.x = Math.PI, l.renderOrder = 10, n.add(l);
    let u = new THREE7.Mesh(new THREE7.RingGeometry(0.42, 0.52, 32), new THREE7.MeshBasicMaterial({
      color: "#ff8a3d",
      transparent: true,
      opacity: 0.6,
      side: THREE7.DoubleSide,
      depthWrite: false
    }));
    u.rotation.x = -Math.PI / 2, u.name = "ring", n.add(u), world.scene.add(n), F.beacon = n;
  }
  let t = F.beacon, o = e.root !== void 0, A = e.x, a = e.z, s = o ? e.root.position.y + (e.sitting ? 1.75 : 2.25) * (e.scale || 1) : e.y ?? 1.2;
  t.position.set(A, 0, a), t.children[0].position.y = s + 0.28 + Math.sin(F.t * 4) * 0.08;
  let r = t.getObjectByName("ring");
  r.position.y = 0.03, r.scale.setScalar(1 + F.t * 1.2 % 1 * 0.35), r.material.opacity = 0.6 * (1 - F.t * 1.2 % 1);
}
function Ff(e) {
  if (!F.on) return;
  F.t += e;
  let t = Bt[F.i], o = $2("coach"), A = state.activitiesDone?.length ?? 0;
  if (A > F.acts && (F.worked = true), F.acts = A, panelOpen && !F.sawBooks && /^The books/.test($2("panel")?.querySelector("h2")?.textContent || "") && (F.sawBooks = true), growPanelState.open && (F.sawGrow = true), mode !== "play") {
    o.hidden = true, Va(null);
    return;
  }
  if (o.hidden = false, Va(t.target ? t.target() : null), F.wait -= e, F.wait <= 0 && (F.wait = 0.5, !t.welcome && !t.final && Lf()), t.done(F.snap)) return tutorialStep();
  t.retreat && t.retreat() && (F.i--, F.snap = Jo(), Wa());
}
function Lf() {
  let e = Bt[F.i], t = $2("coach"), o = t?.querySelector("h4");
  if (!o) return;
  let A = e.body();
  if (t.dataset.body === A) return;
  t.dataset.body = A;
  let s = o.nextElementSibling;
  s && s.tagName === "P" && (s.outerHTML = A);
}
function Tf(e) {
  Ff(e), Za.t -= e, Za.t <= 0 && (Za.t = 0.5, kf(), Cf(), Qf());
}
var Za = { t: 0 };
// Starts the tutorial. Called once for every NEW run (not when resuming a saved one). Players can still skip it.
function Sf() {
  return An(), true;
}
window.addEventListener("keydown", (e) => {
  if (e.target?.tagName === "INPUT" || e.target?.tagName === "TEXTAREA" || mode !== "play") return;
  let t = e.key.toLowerCase(), o = F.on ? Bt[F.i] : null;
  if (o && (o.welcome || o.final) && (t === " " || t === "enter")) {
    e.preventDefault(), e.stopPropagation(), tutorialStep();
    return;
  }
  t === "g" && !dialogOpen && !closing && !traveling && (e.preventDefault(), e.stopPropagation(), growPanelState.open && panelOpen ? closePanel() : !panelOpen && openGrowPanel());
}, true), $2("btnPause")?.addEventListener("click", () => setPaused(!paused)), $2("pauseGo")?.addEventListener("click", () => setPaused(false)), $2("btnGrow")?.addEventListener("click", () => openGrowPanel()), $2("valueCell")?.addEventListener("click", () => openGrowPanel()), $2("btnTutorial")?.addEventListener("click", () => {
  $2("help").hidden = true, $2("btnHelp").setAttribute("aria-expanded", "false"), An();
});
