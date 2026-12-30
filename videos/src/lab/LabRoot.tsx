import { Composition } from 'remotion'
import { FPS, OUTPUT_H, OUTPUT_W } from '../palette'
import { UNIT_TIMINGS } from '../timings'
import { CompositionUT1 } from '../../ut1-it-ot/CompositionUT1'
import { CompositionUT1Lab } from './ut1/CompositionUT1Lab'
import { UT1_LAB_TIMINGS } from './ut1/timingsLab'

export function LabRoot() {
  return (
    <>
      <Composition
        id="UT1"
        component={CompositionUT1}
        durationInFrames={UNIT_TIMINGS.UT1.totalFrames}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="UT1Lab"
        component={CompositionUT1Lab}
        durationInFrames={UT1_LAB_TIMINGS.totalFrames}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
    </>
  )
}
