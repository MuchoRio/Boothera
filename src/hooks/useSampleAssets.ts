import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BUILTIN_SAMPLE_ASSETS,
  clampSamplePanelAspect,
  createCustomSampleAsset,
  resolvePairPanelAspect,
  resolveSampleForPair,
} from '../config/sampleLibrary';
import { loadImageFileAsDataUrl } from '../engine/captureFrame';
import type { SampleAssetItem, SampleCategory, SampleMatchConfig } from '../types/sampleMatch';

export function removeCustomSampleFromPairs(
  pairSampleIds: readonly string[],
  removedId: string,
  fallbackId: string,
): string[] {
  return pairSampleIds.map((id) => (id === removedId ? fallbackId : id));
}

export function useSampleAssets(
  config: Pick<SampleMatchConfig, 'sampleId' | 'pairSampleIds' | 'pairCount' | 'panelRatio'>,
  safePairIndex: number,
  setConfig: React.Dispatch<React.SetStateAction<SampleMatchConfig>>,
  setStatusNotice: (msg: string | null) => void,
  mountedRef: React.RefObject<boolean>,
) {
  const [customSamples, setCustomSamples] = useState<SampleAssetItem[]>([]);
  const [editedPoseUrls, setEditedPoseUrls] = useState<Record<string, string>>({});
  const [aspectByUrl, setAspectByUrl] = useState<Record<string, number>>({});

  const allSamples = useMemo<readonly SampleAssetItem[]>(
    () =>
      [...customSamples, ...BUILTIN_SAMPLE_ASSETS].map((s) =>
        editedPoseUrls[s.id] ? { ...s, url: editedPoseUrls[s.id]!, originalUrl: s.originalUrl ?? s.url } : s,
      ),
    [customSamples, editedPoseUrls],
  );
  const pairSamples = useMemo(
    () => Array.from({ length: config.pairCount }, (_, idx) => resolveSampleForPair(idx, config, allSamples)),
    [allSamples, config],
  );

  useEffect(() => {
    let cancelled = false;
    pairSamples.forEach((sample) => {
      if (!sample || aspectByUrl[sample.url] !== undefined) return;
      const img = new Image();
      img.onload = () => {
        if (cancelled || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;
        const clamped = clampSamplePanelAspect(img.naturalWidth / img.naturalHeight);
        setAspectByUrl((prev) => (prev[sample.url] === clamped ? prev : { ...prev, [sample.url]: clamped }));
      };
      img.src = sample.url;
    });
    return () => { cancelled = true; };
  }, [aspectByUrl, pairSamples]);

  const pairAspects = useMemo(
    () => pairSamples.map((s) => resolvePairPanelAspect(s ? aspectByUrl[s.url] : undefined, config.panelRatio)),
    [aspectByUrl, config.panelRatio, pairSamples],
  );

  const addEditedCustomSample = useCallback((
    rawName: string,
    dataUrl: string,
    category: SampleCategory = 'solo',
    pairIdx?: number,
    originalUrl?: string,
  ) => {
    const targetPair = pairIdx ?? safePairIndex;
    const created = createCustomSampleAsset({ name: rawName || 'Custom Pose' }, dataUrl, category);
    const item: SampleAssetItem = { ...created, originalUrl: originalUrl ?? dataUrl };
    setCustomSamples((prev) => [item, ...prev].slice(0, 24));
    setConfig((prev) => {
      const nextPairIds = [...prev.pairSampleIds];
      nextPairIds[targetPair] = item.id;
      return { ...prev, sampleId: targetPair === 0 ? item.id : prev.sampleId, pairSampleIds: nextPairIds };
    });
    setStatusNotice(`Saved pose "${item.label}" for Pair 0${targetPair + 1}`);
  }, [safePairIndex, setConfig, setStatusNotice]);

  const savePoseCropOverride = useCallback((sampleId: string, dataUrl: string) => {
    setEditedPoseUrls((prev) => ({ ...prev, [sampleId]: dataUrl }));
    setStatusNotice('Updated pose framing. Click Reset anytime to restore original.');
  }, [setStatusNotice]);

  const resetPoseCropOverride = useCallback((sampleId: string) => {
    setEditedPoseUrls((prev) => {
      if (!(sampleId in prev)) return prev;
      const next = { ...prev };
      delete next[sampleId];
      return next;
    });
    setStatusNotice('Restored original pose');
  }, [setStatusNotice]);

  const removeCustomSample = useCallback((sampleId: string) => {
    const fallbackId = BUILTIN_SAMPLE_ASSETS[0]?.id ?? '';
    setCustomSamples((prev) => prev.filter((item) => item.id !== sampleId));
    setEditedPoseUrls((prev) => {
      if (!(sampleId in prev)) return prev;
      const next = { ...prev };
      delete next[sampleId];
      return next;
    });
    setConfig((prev) => ({
      ...prev,
      sampleId: prev.sampleId === sampleId ? fallbackId : prev.sampleId,
      pairSampleIds: removeCustomSampleFromPairs(prev.pairSampleIds, sampleId, fallbackId),
    }));
    setStatusNotice('Removed custom pose');
  }, [setConfig, setStatusNotice]);

  const isSampleEdited = useCallback((id?: string) => Boolean(id && editedPoseUrls[id]), [editedPoseUrls]);

  const uploadCustomSample = useCallback(async (file: File, category: SampleCategory = 'solo', pairIdx?: number) => {
    setStatusNotice(null);
    try {
      const dataUrl = await loadImageFileAsDataUrl(file, 1280);
      if (mountedRef.current) addEditedCustomSample(file.name, dataUrl, category, pairIdx, dataUrl);
    } catch (err) {
      if (mountedRef.current) setStatusNotice(err instanceof Error ? err.message : 'Could not load custom pose.');
    }
  }, [addEditedCustomSample, mountedRef, setStatusNotice]);

  return {
    customSamples, setCustomSamples, editedPoseUrls, setEditedPoseUrls,
    allSamples, pairSamples, pairAspects,
    addEditedCustomSample, savePoseCropOverride, resetPoseCropOverride, removeCustomSample, isSampleEdited, uploadCustomSample,
  };
}
