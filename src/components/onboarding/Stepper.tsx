import { OnboardingStep } from '../../services/onboarding/types'
import { ONBOARDING_STEP_LABELS } from '../../services/onboarding/OnboardingService'

export interface StepperProps {
  current: OnboardingStep
  maxVisited: OnboardingStep
  onChange: (step: OnboardingStep) => void
}

const TOTAL_STEPS = 5

const Stepper = ({ current, maxVisited, onChange }: StepperProps) => {
  return (
    <ol className="onboarding-stepper">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => {
        const step = i as OnboardingStep
        const isActive = step === current
        const isDone = step < maxVisited
        const isClickable = step <= maxVisited
        return (
          <li
            key={step}
            className={`onboarding-stepper__step ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
          >
            <button
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onChange(step)}
            >
              <span className="onboarding-stepper__index">{isDone ? '✓' : i + 1}</span>
              <span className="onboarding-stepper__label">{ONBOARDING_STEP_LABELS[step]}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

export default Stepper