import { kmeans } from "ml-kmeans";

/** 꿈 기록 개수에 따라 적절한 클러스터 개수를 정한다. */
export function pickClusterCount(dreamCount: number): number {
  if (dreamCount < 4) return 0;
  if (dreamCount < 6) return 2;
  if (dreamCount < 9) return 3;
  return 4;
}

/**
 * 임베딩 벡터들을 k개의 클러스터로 묶고, 각 벡터가 속한 클러스터 인덱스를 반환한다.
 * seed를 고정해 같은 데이터에 대해 재실행해도 클러스터링 결과가 흔들리지 않게 한다.
 */
export function clusterEmbeddings(embeddings: number[][], k: number): number[] {
  const result = kmeans(embeddings, k, { seed: 42 });
  return result.clusters;
}
