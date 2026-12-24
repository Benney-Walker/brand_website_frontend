import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LoginBrandPanel } from './LoginBrandPanel'

describe('LoginBrandPanel', () => {
  it('shows the headline and the tagline, with no example credit unions', () => {
    render(<LoginBrandPanel />)

    expect(screen.getByText('Every credit union, one console.')).toBeInTheDocument()
    expect(screen.getByText(/Register credit unions, hand out setup codes/)).toBeInTheDocument()
    expect(screen.queryByText(/CREDIT UNION$/)).not.toBeInTheDocument()
  })
})
