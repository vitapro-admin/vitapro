import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { QuantityInput } from './CheckoutForm'

vi.mock('./actions', () => ({ submitOrderAction: vi.fn() }))

function Harness({ onCommit }: { onCommit: (q: number) => void }) {
  const [q, setQ] = useState(6)
  return (
    <QuantityInput
      label="Počet"
      quantity={q}
      onCommit={(n) => {
        onCommit(n)
        setQ(n)
      }}
    />
  )
}

describe('QuantityInput', () => {
  it('keeps the item while the number is being retyped', () => {
    const onCommit = vi.fn()
    render(<Harness onCommit={onCommit} />)
    const input = screen.getByLabelText('Počet') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '' } })
    expect(onCommit).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { value: '12' } })
    expect(onCommit).toHaveBeenLastCalledWith(12)
    fireEvent.blur(input)
    expect(input.value).toBe('12')
  })

  it('restores the previous number when left empty', () => {
    const onCommit = vi.fn()
    render(<Harness onCommit={onCommit} />)
    const input = screen.getByLabelText('Počet') as HTMLInputElement
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.blur(input)
    expect(onCommit).not.toHaveBeenCalled()
    expect(input.value).toBe('6')
  })
})
