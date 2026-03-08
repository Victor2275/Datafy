import { LineChart, Line, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid} from "recharts"
import "./MoodChart.css"

export default function MoodChart({ data }) {

    const moodLabels = {
        6: "Happy😊",
        5: "Energetic⚡",
        4: "Focused🎯",
        3: "Calm🌿",
        2: "Nostalgic💭",
        1: "Sad☹️"
    }

    const chartData =
         data.length > 0
            ? data
            : [
                { date: " ", moodValue: null },
                { date: "  ", moodValue: null }
            ]

  return (
    <ResponsiveContainer width="100%" height={250}>
    <LineChart
    data={chartData}
    margin={{ left: 10, right: 20, top: 10, bottom: 10 }}
    >

    <defs>
        <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="5%" stopColor="#1db954" stopOpacity={0.4}/>
        <stop offset="95%" stopColor="#1db954" stopOpacity={0}/>
        </linearGradient>
    </defs>

        <CartesianGrid
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="4 4"
        />

        <XAxis
        dataKey="date"
        tick={{ fill: "#9ca3af", fontSize: 12 }}
        tickFormatter={(date) => {
            if (!date) return ""
            const d = new Date(date + "T00:00:00")
            return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
            })
        }}
        />

        <YAxis
        domain={[1,6]}
        ticks={[1,2,3,4,5,6]}
        allowDataOverflow={true}
        tickFormatter={(value) => moodLabels[value]}
        width={90}
        tick={{ fill: "#e5e7eb", fontSize: 13, fontWeight: 500 }}
        />

        <Tooltip />

        <Area
        type="monotone"
        dataKey="moodValue"
        stroke="none"
        fill="url(#moodGradient)"
        dot={false}
        activeDot={false}
        tooltipType="none"
        />

        <Line
        type="natural"
        dataKey="moodValue"
        stroke="#1db954"
        strokeWidth={3}
        dot={{ r: 4 }}
        activeDot={{ r: 6 }}
        connectNulls={false}
        strokeLinecap="round"
        />

      </LineChart>
    </ResponsiveContainer>
  )
}