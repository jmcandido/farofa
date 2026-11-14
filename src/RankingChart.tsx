import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
export default function RankingChart({
  data,
}: {
  data: { name: string; adjusted: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <XAxis dataKey="name" stroke="#777" fontSize={11} />
        <YAxis stroke="#777" fontSize={11} />
        <Tooltip
          contentStyle={{ background: "#202125", border: "1px solid #45464a" }}
          formatter={(v) =>
            Number(v).toLocaleString("pt-BR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          }
        />
        <Bar
          dataKey="adjusted"
          name="KDA"
          fill="#ff6928"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
