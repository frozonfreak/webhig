const LEVELS = { blocking: 'error', warnings: 'warning', observations: 'note' };

export function toSarif(report, registry) {
  const ruleIds = [...new Set(report.findings.map(({ rule_id }) => rule_id))].sort();
  const rules = ruleIds.map((id) => ({
    id,
    shortDescription: { text: registry.rules.get(id).requirement },
    helpUri:
      'https://github.com/frozonfreak/webhig/blob/v' +
      report.hig_version +
      '/rules/' +
      registry.rules.get(id).module +
      '.md',
  }));
  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: 'Web HIG', semanticVersion: report.hig_version, rules } },
        results: report.findings.map((finding) => {
          const [, file, line] = /^(.*?)(?::(\d+))?$/.exec(finding.location);
          return {
            ruleId: finding.rule_id,
            ruleIndex: ruleIds.indexOf(finding.rule_id),
            level: LEVELS[finding.severity_bucket],
            message: { text: finding.message },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: file.split('/').map(encodeURIComponent).join('/') },
                  region: { startLine: Number(line ?? 1) },
                },
              },
            ],
          };
        }),
      },
    ],
  };
}
