import { NotchedChipProps } from "@/types/Note/notchedChip.props";
import { Text, View } from "react-native";
import Svg, { Circle, Defs, Mask, Rect } from "react-native-svg";
import Icon from "../common/Icon/Icon.component";

export default function NotchedChip({
    label,
    isHome = false,
    width = 100,
    height = 36,
}: NotchedChipProps) {
    const notchRadius = 6;
    const dotSize = 8;
    return (
        <View
            style={{
                width,
                height,
                justifyContent: "center",
                alignItems: "center",
                position: "relative",
            }}
        >
            {/* dot */}
            <View
                style={{
                    position: "absolute",
                    bottom: -notchRadius + 2,
                    left: "50%",
                    transform: [{ translateX: -(dotSize / 2) }],
                    width: dotSize,
                    height: dotSize,
                    borderRadius: dotSize / 2,
                    backgroundColor: "#007AFF",
                    zIndex: 0,
                }}
            />
            <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ zIndex: 1 }}>
                <Defs>
                    <Mask id="cutout">
                        <Rect
                            x="0"
                            y="0"
                            width={width}
                            height={height}
                            rx="16"
                            ry="16"
                            fill="white"
                        />
                        <Circle cx={width / 2} cy={height} r={notchRadius} fill="black" />
                    </Mask>
                </Defs>
                <Rect
                    x="0"
                    y="0"
                    width={width}
                    height={height}
                    rx="16"
                    ry="16"
                    fill="rgba(240,240,240,0.9)"
                    mask="url(#cutout)"
                />
            </Svg>
            {isHome ? (
                <Icon name="home" color="#007AFF" style={{ position: "absolute", zIndex: 2 }} />
            ) : (
                <Text
                    style={{
                        position: "absolute",
                        color: "#007AFF",
                        fontWeight: "500",
                        fontSize: 14,
                        zIndex: 2,
                    }}
                    numberOfLines={1}
                >
                    {label}
                </Text>
            )}
        </View>
    );
}
