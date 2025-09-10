import { parseArgs } from 'util';

const { positionals } = parseArgs({
  args: Bun.argv,
  allowPositionals: true,
});

const inputString = positionals[2];
if (!inputString) {
  console.error('No input string provided');
  process.exit(1);
}

const inputJson = JSON.parse(inputString);
// console.log('input: ', inputJson);

/**
 * input:
 * '{
 *      "Auth0Settings": {
 *          "AuthApiClientSettings": {
 *              "Domain": "",
 *              "Audience": "",
 *              "ClientId": "",
 *              "ClientSecret": ""
 *          }
 *      }
 *  }'
 */

function flatten(
  obj: Object | string | number | boolean,
  parentKey?: string,
  result?: Map<string, string>
) {
  if (!result) result = new Map<string, string>();
  if (obj === undefined || obj === null) return result;
  if (typeof obj !== 'object') return result; // value string | number | boolean;

  // recursively flatten
  for (const [key, value] of Object.entries(obj)) {
    const flattenedKey = parentKey ? `${parentKey}__${key}` : key;
    if (typeof value === 'object') {
      flatten(value, flattenedKey, result);
    } else {
      result.set(flattenedKey, value);
    }
  }
  return result;
}

const envMap = flatten(inputJson);
// console.table(envMap);

/*
 * output
 * [
 *   { name: 'Auth0Settings__AuthApiClientSettings__Domain', value: '', slotSetting: false },
 *   { name: 'Auth0Settings__AuthApiClientSettings__Audience', value: '', slotSetting: false },
 *   { name: 'Auth0Settings__AuthApiClientSettings__ClientId', value: '', slotSetting: false },
 *   { name: 'Auth0Settings__AuthApiClientSettings__ClientSecret', value: '', slotSetting: false }
 * ]
 */

const converted = envMap
  .entries()
  .toArray()
  .map(([key, value]) => ({ name: key, value, slotSetting: false }));

await Bun.write(Bun.stdout, JSON.stringify(converted, null, 2) + '\n');
