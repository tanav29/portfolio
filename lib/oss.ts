export interface OSS {
  name: string;
  repo: string;
  link: string;
}

export const oss: OSS[] = [
  {
    name: "Catch incompatible database migrations before updates",
    repo: "pingdotgg/t3code",
    link: "https://github.com/pingdotgg/t3code/pull/34773",
  },
  {
    name: "Build 11 tasks for searching and indexing with Quickwit",
    repo: "kestra-io/plugin-quickwit",
    link: "https://github.com/kestra-io/plugin-quickwit/pull/24",
  },
  {
    name: "Restore extension sign-in for self-hosted teams",
    repo: "CapSoftware/Cap",
    link: "https://github.com/CapSoftware/Cap/pull/4014",
  },
  {
    name: "Reduce startup work on the Layer5 homepage",
    repo: "layer5io/layer5",
    link: "https://github.com/layer5io/layer5/pull/9036",
  },
  {
    name: "Add recruiting tasks and event triggers for Ashby",
    repo: "kestra-io/plugin-ashby",
    link: "https://github.com/kestra-io/plugin-ashby/pull/10",
  },
];
