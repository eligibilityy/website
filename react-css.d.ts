import "react";

declare module "react" {
  interface CSSProperties {
    "--stagger"?: number;
  }
}
