import { renderHook, act } from '@testing-library/react-native';
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';

describe('custom hooks', () => {
  it('useDebouncedValue returns debounced value', async () => {
    const { result, rerender } = await renderHook(
      (props: { val: string }) => useDebouncedValue(props.val, 50),
      { initialProps: { val: 'first' } },
    );

    expect(result.current).toBe('first');

    await rerender({ val: 'second' });

    // Wait 70ms for debounce
    await act(async () => {
      await new Promise<void>(resolve => setTimeout(resolve, 70));
    });

    expect(result.current).toBe('second');
  });

  it('useNetworkStatus reports online status and pending sync count', async () => {
    const { result } = await renderHook(() => useNetworkStatus());
    expect(result.current).not.toBeNull();
    expect(result.current.isOnline).toBe(true);
    expect(typeof result.current.pendingSync).toBe('number');
  });
});
