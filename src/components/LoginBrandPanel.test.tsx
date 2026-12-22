import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LoginBrandPanel } from './LoginBrandPanel'

describe('LoginBrandPanel', () => {
  it('shows the headline and keeps the console picture away from screen readers', () => {
    render(<LoginBrandPanel />)

    expect(screen.getByText('Every credit union, one console.')).toBeInTheDocument()
    const exampleRow = screen.getByText('ASANKRANGWA CREDIT UNION')
    expect(exampleRow.closest('[aria-hidden="true"]')).not.toBeNull()
  })
})
