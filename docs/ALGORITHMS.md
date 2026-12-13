# Algorithms and conventions

| Simulator | Rules used |
|---|---|
| FCFS | Ordered by arrival time, ties by entry order. |
| SJF | Non-preemptive; smallest burst among arrived processes, ties by arrival. |
| Priority | Non-preemptive; **lower number = higher priority**; ties by arrival. |
| SRTF | Preemptive SJF, re-evaluated every time unit; the running process keeps the CPU on a tie. |
| Priority (preemptive) | Same as above using priority (lower number = higher priority). |
| Round Robin | Positive quantum; a process arriving at the same instant a quantum ends is queued before the preempted process. |
| Metrics | Turnaround = completion − arrival; Waiting = turnaround − burst; Response = first CPU time − arrival; Utilization = busy time / (last completion − first arrival). |
| FIFO / LRU / OPT | Frames fill first; OPT evicts the page used farthest in the future (never-used first, ties by frame order). Default example gives 15 / 12 / 9 faults with 3 frames. |
| Banker's | Need = Max − Allocation; safety scan repeats in process order until no more progress. Request check: request ≤ Need, request ≤ Available, then re-run safety on the tentative state. |
| Memory | First / Best / Worst Fit over fixed partitions, one process per partition. |
| Producer–consumer | Semaphores empty = N, full = 0, mutex = 1; blocked operations are reported, not queued. |
| Dining philosophers | Round-based; "naive" deadlocks, "ordered" breaks circular wait. |
| File allocation | Contiguous (first fit run), linked (first free blocks), indexed (one index block + data blocks). |
| Disk scheduling | Requests are cylinder numbers. SCAN/C-SCAN go to the disk edge; LOOK/C-LOOK stop at the last request. For C-SCAN and C-LOOK the return jump is counted in total head movement by default (checkbox to ignore it). Example: head 53, 200 cylinders, requests 98 183 37 122 14 124 65 67 gives FCFS 640, SSTF 236, SCAN 331, C-SCAN 382, LOOK 299, C-LOOK 322. |
| Segmentation | physical = base + offset; trap if offset >= limit or the segment does not exist. Overlapping segments are flagged. |
| Paged translation | page = address div page size, offset = address mod page size, physical = frame x page size + offset; `-` in the page table means page fault. |
