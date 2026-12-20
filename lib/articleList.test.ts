import test from "node:test";
import assert from "node:assert/strict";
import { articlePath, visibleAt, mergePosts } from "./articleList";

test("show a scheduled article at its WIB time, never earlier", () => {
 const date="2026-12-21T06:00:00+07:00";
 const at=Date.parse("2026-12-20T23:00:00Z");
 assert.equal(visibleAt(date,at-1),false);
 assert.equal(visibleAt(date,at),true);
 assert.equal(visibleAt("invalid",at),false);
});

test("identical Blogger and Sanity slugs retain distinct links and IDs",()=>{
 const old={id:"127",title:"Warta",url:"https://example.com/warta.html",published:"2025-01-01",content:""};
 const local={...old,id:"sanity-123",published:"2026-01-01",href:articlePath("warta")};
 const posts=mergePosts([local],[old]);
 assert.equal(posts[0].href,"/blog/artikel/warta");
 assert.deepEqual(posts[1],old);
 assert.deepEqual(mergePosts([], [old]),[old]);
 assert.deepEqual(mergePosts([local], []),[local]);
});
