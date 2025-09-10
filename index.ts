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

console.log('input: ', inputJson);
/**
 * input:
 * '{
        "Auth0Settings": {
            "AuthApiClientSettings": {
            "Domain": "",
            "Audience": "",
            "ClientId": "",
            "ClientSecret": ""
            }
        }
    }'
 */

const envMap = new Map<string, string>();
function flatten(obj: Object | string | number | boolean, parentKey?: string) {
  if (obj === undefined || obj === null) return '';
  if (!(obj instanceof Object)) return obj; // value string | number | boolean;

  // recursively flatten
  const entries = Object.entries(obj);
  for (const [key, value] of entries) {
    const flattenedKey = parentKey ? `${parentKey}__${key}` : key;
    if (value instanceof Object) {
      flatten(value, flattenedKey);
      continue;
    }

    envMap.set(flattenedKey, value);
  }
}

flatten(inputJson);
console.table(envMap);

/*
 * output
 * {
    "name": "OktaSettings__ClientId",
    "value": "abcd",
    "slotSetting": false
    }
*/

const converted = envMap
  .entries()
  .toArray()
  .map(([key, value]) => ({ name: key, value, slotSetting: false }));

console.log(converted);
