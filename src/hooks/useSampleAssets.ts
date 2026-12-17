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

export function useSampleAssets(
  config: Pick<SampleMatchConfig, 'sampleId' | 'pairSampleIds' | 'pairCount' | 'panelRatio'>,
  safePairIndex: number,
  setConfig: React.Dispatch<React.SetStateAction<SampleMatchConfig>>,
  setStatusNotice: (msg: string | null) => void,
  mountedRef: React.RefObject<boolean>,
) {
  const [customSamples, setCustomSamples] = useState<SampleAssetItem[]>([]);
  const [aspectByUrl, setAspectByUrl] = useState<Record<string, number>>({});

  const allSamples = useMemo<readonly SampleAssetItem[]>(
    () => [...customSamples, ...BUILTIN_SAMPLE_ASSETS],
    [customSamples],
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

  const addEditedCustomSample = useCallback((rawName: string, dataUrl: string, category: SampleCategory = 'solo', pairIdx?: number) => {
    const targetPair = pairIdx ?? safePairIndex;
    const item = createCustomSampleAsset({ name: rawName || 'Custom Pose' }, dataUrl, category);
    setCustomSamples((prev) => [item, ...prev].slice(0, 24));
    setConfig((prev) => {
      const nextPairIds = [...prev.pairSampleIds];
      nextPairIds[targetPair] = item.id;
      return { ...prev, sampleId: targetPair === 0 ? item.id : prev.sampleId, pairSampleIds: nextPairIds };
    });
    setStatusNotice(`Saved pose "${item.label}" for Pair 0${targetPair + 1}`);
  }, [safePairIndex, setConfig, setStatusNotice]);

  const uploadCustomSample = useCallback(async (file: File, category: SampleCategory = 'solo', pairIdx?: number) => {
    setStatusNotice(null);
    try {
      const dataUrl = await loadImageFileAsDataUrl(file, 1280);
      if (mountedRef.current) addEditedCustomSample(file.name, dataUrl, category, pairIdx);
    } catch (err) {
      if (mountedRef.current) setStatusNotice(err instanceof Error ? err.message : 'Could not load custom pose.');
    }
  }, [addEditedCustomSample, mountedRef, setStatusNotice]);

  return {
    customSamples,
    setCustomSamples,
    allSamples,
    pairSamples,
    pairAspects,
    addEditedCustomSample,
    uploadCustomSample,
  };
}
