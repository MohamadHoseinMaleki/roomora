import { useMemo } from 'react';
import type { StoreApi } from 'zustand';
import type { RoomStore } from '../../types/room';
import { useRoomStore } from '../../store/roomStore';
import {
  createRoomEngineAdapter,
  type RoomEngineAdapter,
} from './roomEngineAdapter';

type RoomStoreApi = Pick<StoreApi<RoomStore>, 'getState' | 'setState' | 'subscribe'>;

/**
 * Returns a memoised engine adapter for the given Zustand store
 * (defaults to the built-in Roomora store). Use this from app code that
 * needs to command the 3D engine without importing engine internals.
 */
export function useRoomEngine(
  storeApi: RoomStoreApi = useRoomStore as unknown as RoomStoreApi,
): RoomEngineAdapter {
  return useMemo(() => createRoomEngineAdapter(storeApi), [storeApi]);
}
