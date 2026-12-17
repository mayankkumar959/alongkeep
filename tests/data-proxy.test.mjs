import {test} from "node:test";
import assert from "node:assert/strict";
import {allowedDataPath} from "../lib/data-proxy.mjs";
test("only app data operations are proxied",()=>{assert.equal(allowedDataPath(["households"],"GET"),true);assert.equal(allowedDataPath(["households"],"POST"),true);assert.equal(allowedDataPath(["rpc","record_service_visit"],"POST"),true);for(const p of [["rpc","claim_due_push_devices"],["neon_auth"],[".."],["auth","user"],["rpc","remove_expired_push_device"],["households","extra"]])assert.equal(allowedDataPath(p,"POST"),false);assert.equal(allowedDataPath(["rpc","accept_household_invite"],"GET"),false);});
