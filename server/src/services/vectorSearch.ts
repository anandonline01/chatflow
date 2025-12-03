import { queryVectors } from './pineconeService.js';

export interface SimilarChunk {
  id: string;
  document_id: string;
  content: string;
  chunk_index: number;
  similarity: number;
}

export async function findSimilarChunks(
  queryEmbedding: number[],
  chatbotId: string,
  matchThreshold: number = 0.7,
  matchCount: number = 5
): Promise<SimilarChunk[]> {
  try {
    // Query Pinecone for similar vectors
    const matches = await queryVectors(
      queryEmbedding,
      chatbotId,
      matchCount
    );

    // Filter by threshold and map to SimilarChunk format
    return matches
      .filter((match) => (match.score || 0) >= matchThreshold)
      .map((match) => ({
        id: match.id,
        document_id: match.metadata?.document_id as string || '',
        content: match.metadata?.content as string || '',
        chunk_index: match.metadata?.chunk_index as number || 0,
        similarity: match.score || 0,
      }));
  } catch (error: any) {
    console.error('Error finding similar chunks from Pinecone:', error);
    
    // If Pinecone is not configured, return empty array
    if (error.message?.includes('PINECONE_API_KEY')) {
      console.warn('Pinecone not configured. Returning empty results.');
      return [];
    }
    
    throw error;
  }
}

