import * as React from "react";
import { View } from "react-native";
import Svg, { Rect } from "react-native-svg";

type Props = { data: number[][]; cell?: number; gap?: number };
export default function Heatmap({ data, cell=18, gap=4 }: Props){
  const rows = data.length;
  const cols = data[0]?.length ?? 0;
  const W = cols*cell + (cols-1)*gap;
  const H = rows*cell + (rows-1)*gap;
  const max = Math.max(...data.flat());
  const min = Math.min(...data.flat());
  const color = (v:number)=>{
    const t = (v-min)/(max-min || 1); // 0..1
    // blue -> green -> yellow -> red
    const r = Math.round(255 * Math.max(0, t-0.2));
    const g = Math.round(255 * (t<0.5 ? t*2 : (1-(t-0.5)*2)));
    const b = Math.round(255 * (1-t));
    return `rgb(${r},${g},${b})`;
  };
  return (
    <View>
      <Svg width={W} height={H}>
        {data.map((row,r)=> row.map((v,c)=>(
          <Rect key={`${r}-${c}`}
            x={c*(cell+gap)} y={r*(cell+gap)} width={cell} height={cell} rx={3}
            fill={color(v)} />
        )))}
      </Svg>
    </View>
  );
}
