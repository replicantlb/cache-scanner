#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { scan } from './scanner.js';
import { formatTable, formatJson } from './table.js';

const program = new Command();

program
  .name('cache-scanner')
  .description('Scan and report local cache files on macOS')
  .version('1.0.0')
  .option('-j, --json', 'Output as JSON', false)
  .option('-c, --custom <paths...>', 'Custom paths to scan')
  .option('--no-system', 'Exclude system caches')
  .option('--no-browser', 'Exclude browser caches')
  .option('--no-dev', 'Exclude dev tool caches')
  .option('-m, --min-size <mb>', 'Only show entries larger than N MB')
  .action(async (opts) => {
    const minSize = opts.minSize ? Number.parseInt(opts.minSize, 10) : undefined;

    try {
      const result = await scan({
        json: opts.json,
        includeSystem: opts.system,
        includeBrowser: opts.browser,
        includeDev: opts.dev,
        customPaths: opts.custom,
        minSize,
      });

      if (opts.json) {
        console.log(formatJson(result));
      } else {
        if (result.entries.length > 0) {
          console.log(formatTable(result));
        } else {
          console.log(chalk.yellow('No cache entries found.'));
        }
        console.log(
          chalk.gray(`\nScanned in ${(result.scanTime / 1000).toFixed(1)}s`),
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(chalk.red(`Error: ${message}`));
      process.exit(1);
    }
  });

program.parse();
