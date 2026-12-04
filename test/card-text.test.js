import test from 'node:test';
import assert from 'node:assert/strict';
import {displayTitle,displaySummary} from '../web/card-text.js';

test('show a readable card title instead of a URL or image filename',()=>{
  const url=new URL('https://publication.example.org/what-happened-to-food-photos?utm_source=sample');
  assert.equal(displayTitle({title:url.href},url),'What happened to food photos');
  assert.equal(displayTitle({kind:'image',title:'android_8921748029120476520.png'},url),'What happened to food photos');
  const opaque=new URL('https://publication.example.org/p/521');
  assert.equal(displayTitle({title:opaque.href},opaque),'Saved link from publication.example.org');
  assert.equal(displayTitle({title:'A real title'},url),'A real title');
  assert.equal(displayTitle({kind:'text',title:'fieldnotes.png'},null),'fieldnotes.png');
});
test('remove duplicate caption and share tracking from display, not saved content',()=>{
  const url=new URL('https://news.example.org/top-story');
  const item={title:'My title',summary:'My title https://news.example.org/top-story?utm_source=mobile via @paper'};
  assert.equal(displaySummary(item,url,'My title'),'');
  assert.match(item.summary,/utm_source/);
  assert.equal(displaySummary({title:'Other',summary:'One useful point. https://news.example.org/top-story?utm_source=mobile'},url,'Other'),'One useful point.');
  assert.equal(displaySummary({summary:'Worth reading https://others.example.org/news'},url,'Title'),'Worth reading https://others.example.org/news');
  const video=new URL('https://www.youtube.com/watch?v=AAA');
  assert.equal(displaySummary({summary:'Also https://www.youtube.com/watch?v=BBB'},video,'Title'),'Also https://www.youtube.com/watch?v=BBB');
});
