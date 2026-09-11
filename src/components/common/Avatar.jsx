import { colorForName, initialOf } from '../../utils/avatar'

export default function Avatar({ name, size = 28 }) {
  return (
    <span
      className="avatar"
      style={{ background: colorForName(name || '?'), width: size, height: size, fontSize: size * 0.42 }}
      title={name}
    >
      {initialOf(name)}
    </span>
  )
}
