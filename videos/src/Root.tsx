import { Composition } from 'remotion'
import { DURATION_FRAMES, FPS, OUTPUT_H, OUTPUT_W } from './palette'
import { PilotUT1 } from './PilotUT1'
import { PosterUT1 } from './PosterUT1'
import { PosterUT2 } from './PosterUT2'
import { PosterUT3 } from './PosterUT3'
import { UNIT_TIMINGS } from './timings'
import { CompositionUT1 } from '../ut1-it-ot/CompositionUT1'
import { CompositionUT2 } from '../ut2-thd-microbit/CompositionUT2'
import { CompositionUT3 } from '../ut3-cloud-dashboard/CompositionUT3'

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="PilotUT1"
        component={PilotUT1}
        durationInFrames={DURATION_FRAMES}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="UT1"
        component={CompositionUT1}
        durationInFrames={UNIT_TIMINGS.UT1.totalFrames}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="UT2"
        component={CompositionUT2}
        durationInFrames={UNIT_TIMINGS.UT2.totalFrames}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="UT3"
        component={CompositionUT3}
        durationInFrames={UNIT_TIMINGS.UT3.totalFrames}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="PosterUT1"
        component={PosterUT1}
        durationInFrames={1}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="PosterUT2"
        component={PosterUT2}
        durationInFrames={1}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
      <Composition
        id="PosterUT3"
        component={PosterUT3}
        durationInFrames={1}
        fps={FPS}
        width={OUTPUT_W}
        height={OUTPUT_H}
      />
    </>
  )
}
