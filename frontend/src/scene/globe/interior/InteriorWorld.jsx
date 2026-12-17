import SnowGround from './SnowGround'
import ChristmasTree from './ChristmasTree'
import TreeStar from './TreeStar'
import GiftStack from './GiftStack'
import CodeTerminal from './CodeTerminal'
import GitConstellation from './GitConstellation'
import CodeBrackets from './CodeBrackets'

/**
 * Everything that lives inside the glass, in local globe coordinates
 * (origin = sphere centre). Layout is deliberate: the tree anchors the
 * centre-left, gifts in the foreground, the terminal on the right and
 * the git graph floating high on the left.
 */
export default function InteriorWorld({ preset }) {
  return (
    <group>
      <SnowGround />

      <ChristmasTree position={[-0.16, -0.42, -0.04]} bulbs={preset.bulbs} />
      <TreeStar position={[-0.16, 1.03, -0.04]} />

      <GiftStack />

      <CodeTerminal position={[0.6, -0.3, 0.3]} rotation={[0, -0.34, 0]} />

      <GitConstellation position={[-0.66, 0.42, -0.18]} />

      <CodeBrackets position={[0.34, 0.88, 0.3]} />
    </group>
  )
}
