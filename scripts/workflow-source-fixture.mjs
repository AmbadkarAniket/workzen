const originalFetch = globalThis.fetch;
globalThis.fetch = (url, options) =>
  url === 'https://boards-api.greenhouse.io/v1/boards/joblaunch-fixture/jobs?content=true'
    ? Promise.resolve(Response.json({jobs:[{
        id: 125, title: 'Python Developer', location: {name:'Remote'},
        absolute_url:'https://example.test/jobs/125', content:'Build applications with Python.',
      }]}))
    : originalFetch(url, options);