declare module "@ybouane/liquidglass" {
  type LiquidGlassOptions = {
    root: HTMLElement;
    glassElements: HTMLElement[];
    defaults: {
      cornerRadius: number;
      blurAmount: number;
      refraction: number;
      chromAberration: number;
      edgeHighlight: number;
      specular: number;
      opacity: number;
      shadowOpacity: number;
      floating: boolean;
      button: boolean;
    };
  };

  export class LiquidGlass {
    static init(options: LiquidGlassOptions): Promise<LiquidGlass>;
    destroy(): void;
  }
}
