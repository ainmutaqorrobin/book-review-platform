import {
  disconnectReviewEnrichmentQueue,
  getReviewEnrichmentQueue,
} from "../queues/reviewEnrichment";

try {
  const queue = getReviewEnrichmentQueue();
  await queue.waitUntilReady();

  const failedCount = await queue.getJobCountByTypes("failed");
  await queue.retryJobs({ state: "failed" });

  console.log(`Queued ${failedCount} failed review summaries to run again.`);
} catch (error) {
  console.error("Could not retry failed review summaries:", error);
  process.exitCode = 1;
} finally {
  await disconnectReviewEnrichmentQueue();
}
