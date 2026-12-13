// Theory curriculum organised by topic. `concepts` are the checklist items used for progress tracking.
export const TOPICS = [
  {
    id: 'intro', title: 'Introduction to Operating Systems', icon: '◎', minutes: 12, labs: [],
    summary: 'What an OS is, what it does, and how it is structured.',
    concepts: ['Define an operating system', 'Describe kernel vs user mode', 'Compare OS structures', 'Explain system calls'],
    sections: [
      { h: 'What is an operating system?', p: ['An operating system (OS) is system software that manages hardware and provides services to application programs. It acts as an intermediary between the user and the computer hardware, and as a resource manager for the CPU, memory, storage and I/O devices.', 'Goals of an OS: convenience (easy to use), efficiency (good use of hardware), and ability to evolve (new hardware and services can be added).'] },
      { h: 'Kernel mode and user mode', p: ['Hardware supports at least two modes. User mode restricts privileged instructions; kernel mode lets the OS execute everything. A mode bit distinguishes them, and a trap or interrupt switches the CPU into kernel mode.'], bullets: ['User programs request OS services through system calls.', 'A timer interrupt guarantees the OS regains control of the CPU.', 'Illegal operations in user mode raise a trap to the OS.'] },
      { h: 'OS structures', p: ['A monolithic kernel runs all services in one address space: fast, but a bug can crash everything. Layered designs build the OS in levels. Microkernels keep only the essentials (IPC, scheduling, basic memory management) in the kernel and run other services in user space, improving reliability at some performance cost. Modern systems often use loadable modules and hybrid designs.'] },
      { h: 'System calls', p: ['System calls are the programming interface to OS services: process control (fork, exec, exit), file management (open, read, write, close), device management, information maintenance and communication. Parameters are passed in registers, in a table in memory, or on the stack.'], code: 'pid_t pid = fork();\nif (pid == 0) {\n  execlp("ls", "ls", NULL);   // child\n} else {\n  wait(NULL);                 // parent waits\n}' },
    ],
  },
  {
    id: 'processes', title: 'Processes and Threads', icon: '⬡', minutes: 15, labs: [],
    summary: 'Process states, the PCB, context switching and multithreading.',
    concepts: ['List the process states', 'Explain the PCB', 'Describe a context switch', 'Contrast processes and threads'],
    sections: [
      { h: 'The process concept', p: ['A process is a program in execution: code (text), data, heap, stack, plus the program counter and registers. A program is passive; a process is active.'] },
      { h: 'Process states and the PCB', p: ['A process moves among New, Ready, Running, Waiting (Blocked) and Terminated. The Process Control Block (PCB) stores the state, program counter, CPU registers, scheduling information, memory-management information, accounting data and I/O status.'], bullets: ['Ready → Running: dispatched by the scheduler.', 'Running → Ready: preempted (timer interrupt).', 'Running → Waiting: requests I/O or waits for an event.', 'Waiting → Ready: I/O or event completes.'] },
      { h: 'Context switching', p: ['When the CPU switches from one process to another, the OS saves the state of the old process into its PCB and loads the saved state of the new one. Context-switch time is pure overhead because no useful work is done while switching.'] },
      { h: 'Threads', p: ['A thread is a lightweight unit of CPU execution within a process. Threads share code, data and open files but have their own program counter, registers and stack. Benefits: responsiveness, resource sharing, economy and scalability on multicore CPUs. Multithreading models: many-to-one, one-to-one and many-to-many.'] },
    ],
  },
  {
    id: 'scheduling', title: 'CPU Scheduling', icon: '▤', minutes: 18, labs: ['scheduling'],
    summary: 'FCFS, SJF, Priority and Round Robin with performance criteria.',
    concepts: ['Define scheduling criteria', 'Compute FCFS waiting times', 'Explain SJF and starvation', 'Choose a Round Robin quantum'],
    sections: [
      { h: 'Scheduling criteria', p: ['Schedulers are compared by CPU utilization, throughput, turnaround time (completion − arrival), waiting time (turnaround − burst) and response time (first run − arrival). We usually maximise utilization and throughput and minimise the three times.'] },
      { h: 'FCFS and SJF', p: ['First-Come First-Served is simple and non-preemptive but suffers from the convoy effect: short processes wait behind a long one. Shortest-Job-First gives the minimum average waiting time for a given set of jobs, but requires knowing the next burst length and can starve long jobs.'] },
      { h: 'Preemptive variants: SRTF and preemptive priority', p: ['Shortest-Remaining-Time-First is the preemptive version of SJF: whenever a new process arrives, the CPU is taken away if the newcomer\'s burst is shorter than the remaining time of the running process. It gives the lowest average waiting time but increases context switches. Preemptive priority works the same way using priorities instead of burst times.'] },
      { h: 'Priority scheduling', p: ['Each process has a priority; the CPU goes to the highest priority (in this lab a lower number means higher priority). Starvation of low-priority processes is solved by aging: gradually raising the priority of waiting processes.'] },
      { h: 'Round Robin', p: ['Each process receives a small time quantum (q) in a circular ready queue. If q is very large RR behaves like FCFS; if q is tiny, context-switch overhead dominates. A common rule of thumb is that about 80% of CPU bursts should be shorter than q.'], code: 'avg_waiting = Σ (turnaround_i − burst_i) / n\nturnaround  = completion − arrival' },
    ],
  },
  {
    id: 'sync', title: 'Synchronization and IPC', icon: '⇄', minutes: 16, labs: ['ipc', 'dining'],
    summary: 'Race conditions, critical sections, semaphores and classic problems.',
    concepts: ['Explain a race condition', 'State the three critical-section requirements', 'Use semaphores (wait/signal)', 'Solve producer-consumer'],
    sections: [
      { h: 'Race conditions and the critical section', p: ['When several processes access shared data and the result depends on execution order, a race condition exists. A solution to the critical-section problem must provide mutual exclusion, progress and bounded waiting.'] },
      { h: 'Semaphores and mutexes', p: ['A semaphore is an integer variable accessed only through atomic wait(P) and signal(V). A binary semaphore (mutex) provides mutual exclusion; a counting semaphore manages a pool of resources.'], code: 'wait(S):   while (S <= 0) ;  S--;\nsignal(S): S++;' },
      { h: 'Producer-consumer (bounded buffer)', p: ['Semaphores empty = N, full = 0 and mutex = 1 coordinate the producer and consumer. The producer waits on empty then mutex, inserts, then signals mutex and full; the consumer does the reverse.'] },
      { h: 'Dining philosophers', p: ['Five philosophers share five forks. If each takes the left fork first, a circular wait produces deadlock. Fixes: allow at most four to sit, pick both forks atomically, or break the symmetry with an ordered acquisition.'] },
    ],
  },
  {
    id: 'deadlock', title: 'Deadlocks', icon: '⛓', minutes: 14, labs: ['banker'],
    summary: 'Coffman conditions, prevention, avoidance and the Banker\'s algorithm.',
    concepts: ['List the four Coffman conditions', 'Read a resource-allocation graph', 'Compute the Need matrix', 'Find a safe sequence'],
    sections: [
      { h: 'Necessary conditions', p: ['A deadlock can occur only if all four hold at once: mutual exclusion, hold and wait, no preemption and circular wait.'] },
      { h: 'Handling deadlocks', p: ['Prevention breaks at least one condition. Avoidance requires advance information and grants requests only if the system stays safe. Detection and recovery allow deadlocks and then fix them by terminating processes or preempting resources. Some systems simply ignore the problem.'] },
      { h: 'Banker\'s algorithm', p: ['Available is the vector of free resources, Max the declared maximum demand, Allocation the current holdings and Need = Max − Allocation. The safety algorithm repeatedly finds a process whose Need ≤ Work, assumes it finishes, and adds its Allocation back to Work. If every process can finish the state is safe.'], code: 'Work = Available; Finish[i] = false\nrepeat: find i with !Finish[i] and Need[i] <= Work\n        Work += Allocation[i]; Finish[i] = true' },
    ],
  },
  {
    id: 'memory', title: 'Main Memory Management', icon: '▦', minutes: 15, labs: ['memory', 'translation', 'segmentation'],
    summary: 'Address binding, contiguous allocation, fragmentation, paging and segmentation.',
    concepts: ['Distinguish logical and physical addresses', 'Compare first/best/worst fit', 'Differentiate internal and external fragmentation', 'Translate a paged address'],
    sections: [
      { h: 'Address spaces', p: ['The CPU generates logical addresses; the memory-management unit (MMU) maps them to physical addresses using a relocation (base) register and limit register or a page table.'] },
      { h: 'Contiguous allocation', p: ['First fit takes the first hole that is big enough; best fit takes the smallest sufficient hole; worst fit takes the largest. First and best fit usually perform better than worst fit in terms of speed and storage use. Internal fragmentation is wasted space inside an allocated block; external fragmentation is scattered free space too small to use. Compaction can reduce external fragmentation.'] },
      { h: 'Paging', p: ['Physical memory is divided into fixed-size frames and logical memory into pages of the same size. A logical address is split into page number p and offset d. The page table maps p to a frame number f, and the physical address is f × page size + d. A TLB caches recent translations.'], code: 'page number  = address / page_size\noffset       = address % page_size\nphysical     = frame[page] * page_size + offset' },
      { h: 'Segmentation', p: ['Segmentation supports the programmer\'s view of memory as a set of variable-size segments (code, stack, heap). Each logical address is <segment, offset>. The segment table holds a base and a limit for every segment; if the offset is not less than the limit the hardware traps to the OS, otherwise the physical address is base + offset.'], code: 'if (offset >= limit[s]) trap();\nphysical = base[s] + offset;' },
    ],
  },
  {
    id: 'virtual', title: 'Virtual Memory and Page Replacement', icon: '◈', minutes: 16, labs: ['paging'],
    summary: 'Demand paging, page faults, FIFO, LRU, Optimal and thrashing.',
    concepts: ['Explain demand paging', 'Trace a page fault', 'Compare FIFO, LRU and OPT', 'Describe thrashing'],
    sections: [
      { h: 'Demand paging', p: ['Pages are loaded only when referenced. A reference to a page not in memory causes a page fault: the OS finds a free frame (or selects a victim), reads the page from disk, updates the page table and restarts the instruction.'] },
      { h: 'Page replacement algorithms', p: ['FIFO replaces the oldest page and may suffer Belady\'s anomaly (more frames, more faults). Optimal replaces the page that will not be used for the longest time; it has the fewest faults but cannot be implemented in practice and is used as a benchmark. LRU replaces the least recently used page and approximates OPT well.'] },
      { h: 'Thrashing', p: ['When a process lacks enough frames it faults continually, spending more time paging than executing. The working-set model and page-fault-frequency control keep each process supplied with the frames it needs.'] },
    ],
  },
  {
    id: 'files', title: 'File Systems and Storage', icon: '▣', minutes: 14, labs: ['files', 'disk'],
    summary: 'File concepts, directories, allocation methods and free-space management.',
    concepts: ['List file attributes and operations', 'Compare directory structures', 'Compare contiguous, linked and indexed allocation', 'Describe free-space management'],
    sections: [
      { h: 'Files and directories', p: ['A file is a named collection of related information. Attributes include name, type, location, size, protection and timestamps. Directory structures include single-level, two-level, tree and acyclic-graph designs.'] },
      { h: 'Allocation methods', p: ['Contiguous allocation gives fast sequential and direct access but suffers from external fragmentation and growth problems. Linked allocation avoids external fragmentation but is slow for direct access and fragile if a pointer is lost (FAT improves this). Indexed allocation keeps all block pointers in an index block and supports direct access at the cost of index overhead.'] },
      { h: 'Free-space management', p: ['Common approaches: bit vector (bitmap), linked free list, grouping and counting. '] },
      { h: 'Disk scheduling', p: ['Seek time dominates disk access time, so the order of requests matters. FCFS is fair but wanders. SSTF serves the nearest request and can starve distant ones. SCAN (the elevator algorithm) sweeps from one end to the other serving requests on the way, then reverses. C-SCAN sweeps in one direction only and jumps back to the start, giving more uniform waiting times. LOOK and C-LOOK are variants that turn around at the last request instead of the disk edge.'] },
    ],
  },
];

export const getTopic = (id) => TOPICS.find((t) => t.id === id);
export const TOTAL_CONCEPTS = TOPICS.reduce((s, t) => s + t.concepts.length, 0);
