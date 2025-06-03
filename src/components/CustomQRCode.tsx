import React from "react";
import QRCode from "react-qr-code";
import { colors } from "../utils/colors";

interface CustomQRCodeProps {
  value: string;
  size?: number;
}

const CustomQRCode: React.FC<CustomQRCodeProps> = ({ value, size = 180 }) => (
  <div style={{ background: "#fff", padding: 16, borderRadius: 24, display: "inline-block" }}>
    <svg width={size} height={size} style={{ borderRadius: 16 }}>
      <defs>
        <linearGradient id="orange-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={colors.orange} />
          <stop offset="100%" stopColor={colors.orangeDark} />
        </linearGradient>
      </defs>
      <QRCode
        value={value}
        size={size}
        bgColor="transparent"
        fgColor="url(#orange-gradient)" // dégradé orange
        style={{ shapeRendering: "geometricPrecision" }}
      />
    </svg>
  </div>
);

export default CustomQRCode;