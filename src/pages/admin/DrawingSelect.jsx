import { DRAWINGS } from '../../lib/drawings'

export default function DrawingSelect({ value, onChange }) {
  return (
    <label>Ilustración mientras no haya foto
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(DRAWINGS).map(([id, drawing]) => <option key={id} value={id}>{drawing.label}</option>)}
      </select>
    </label>
  )
}
