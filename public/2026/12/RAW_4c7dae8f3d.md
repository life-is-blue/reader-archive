---
id: "RAW_4c7dae8f3d"
title: "不同类型的数据库及其存在的原因"
url: "https://blog.bytebytego.com/p/the-different-database-shapes-and"
source: "ByteByteGo Newsletter"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-25T00:30:54.000Z"
score: 89
read_time_min: 11
---

# 不同类型的数据库及其存在的原因

> 本文介绍了不同类型的数据库，并说明何时应使用索引、键值存储、文档数据库、宽列数据库、时序数据库、对象数据库和图数据库，以匹配数据访问模式与一致性需求。

## 核心要点

- **索引能加快读取，但代价是增加写入工作和存储占用。**：文章指出，维护索引可以让数据库根据歌曲 ID 快速找到播放列表，但每次插入、更新或删除数据时，也必须修改索引，从而增加写入延迟和存储用量。
- **数据建模应让存储事实的方式符合一致性需求。**：关系型数据库会将不同事实保存在单独的行中，因此可以独立更新（例如保留账单地址）；文档数据库则会嵌入相关字段，以便原子性地修改。这体现了灵活性与一致性之间的权衡。
- **键值存储适合直接查找，但不适合查询嵌入值。**：短代码可以通过键值存储直接映射到 URL；但要查找所有包含特定域名的链接，就需要索引或其他辅助结构，因为值本身没有建立索引。
- **宽列数据库和时序数据库通过分区与副本策略处理海量数据和高频数据。**：如聊天频道和传感器数据流的案例所示，这类数据库通过分区键分发数据行、使用聚簇列排列数据，并借助副本集以及法定人数读取和写入，在高负载下保障可用性。
- **只有当特定工作负载造成瓶颈时，才有理由添加第二个数据库。**：文章认为，当搜索流量拖慢主数据库时，可以考虑采用多语言持久化；事务发件箱模式则有助于让两个存储保持同步，避免数据过时。

## 正文

Let’s say you run a music app with 10 million playlists. When a listener opens a playlist, you need to show the songs in the order they chose. To serve this requirement, you could store each playlist as an ordered list of song IDs.

Now imagine that a particular record label withdraws a song. You want to notify all the users whose playlist contains that song. You know the song ID, but how do you find the playlists?

As things stand, you might have to open all 10 million lists. You could speed up the second lookup by keeping a list of playlists for each song. Then you could go straight from the song ID to the relevant playlists.

This reverse lookup is an example of an index. It saves a lot of work when you read data, but it comes at the cost of extra work when you are writing data to the database. The index also occupies storage space, and the database has to update it whenever someone adds or removes a record.

In this article, we’re going to look at how different types of databases handle this type of problem. Here’s what we will cover:

- When do you need an index
- When should two data points live together
- When is a key enough
- What if one key leads to millions of records
- The spike inside an average case
- Tracing a faulty item using database queries
- Searching by words and meaning
- When is a second database worth running

[https://media.bestblogs.dev/20261224230651_6f9932ff-43db-4d09-8f77-3f4e9ef30f51_2650x3068.png](https://media.bestblogs.dev/20261224230651_6f9932ff-43db-4d09-8f77-3f4e9ef30f51_2650x3068.png)

## When Do You Need an Index?

![](https://media.bestblogs.dev/20261210170906_d4cc6d19-6408-4715-9114-eed6f7e90d99_3426x400.png)

![](https://media.bestblogs.dev/20261210170906_2123288a-7f08-4057-8d47-bac46aa9d164_3410x400.png)

## Normally $150/year. Free today, courtesy of Google Antigravity

This post is normally for paid subscribers. Right now, Google Antigravity picked up the tab so the whole community can read it.

You’re reading free, courtesy of Google Antigravity.

           Already a paid subscriber? [Switch accounts](https://substack.com/sign-in?redirect=%2Fp%2Fthe-different-database-shapes-and&for_pub=bytebytego&change_user=false)

If a label withdraws a song once a year, an overnight scan might be a perfectly reasonable solution. But if every song page displays the playlists that are featuring it, you’ll want that index to be ready whenever someone opens the page.

[https://media.bestblogs.dev/20261224230651_74a79cee-5fc2-4b58-a3d3-579886332d34_3446x1784.png](https://media.bestblogs.dev/20261224230651_74a79cee-5fc2-4b58-a3d3-579886332d34_3446x1784.png)

An access pattern talks about what we know when a request arrives, what we need as a response, how often the request is made and how long you can wait for the response. The frequency of writes is also quite important. Thousands of people editing a shared playlist during a live event will keep that index much busier than a single listener would.

Database labels such as SQL and NoSQL tell us very little about these demands. As you might know, SQL is a language for querying and changing data. NoSQL groups together systems that work in very different ways.

By a database type, we mean how it organises data and which operations that setup makes easy. The first decision you have to make as a developer is about which facts and data points you should keep together.

## When Should Two Data Points Live Together?

Let’s say you have a customer who moves from New York to San Francisco. You can update their address in your records. But should the address on an invoice that was issued to them last year be changed as well?

A relational database represents facts in tables. Each customer might have a row with a unique ID, and each invoice might carry that ID. A join can then match the IDs so you can bring information from both tables into one result.

This relational model was introduced partly to let developers work independently of the physical storage layout. For example, you can ask which customers bought a particular item last month and let the database decide which tables and indexes to read first.

You can also ask the database to enforce rules. For example, a foreign key can prevent an invoice from referring to a customer who doesn’t exist. A transaction can save an invoice and its line items together, so a failure halfway through leaves us with neither.

If you fetch the customer’s current address through a join every time you print an invoice, last year’s invoice now shows San Francisco. You need to preserve the original billing address.

A document database lets us store a record with nested fields and lists. For example, an invoice document (record) can contain the billing address, the items, their quantities and the prices you charged at the time of purchase. Some invoices may also include delivery instructions. You can fetch the whole invoice document in one operation and still query individual fields.

In some of these databases, a write to one document is atomic. This means that either all its changes take effect or none do. You can also have transactions across documents, generally at a higher cost. For example, imagine copying a customer’s current phone number into every invoice and having to correct hundreds of copies when it changes.

To be clear, you can preserve an invoice address in a relational table as well. The design question is whether two values that happen to be equal today should always change together.

## When is a Key Enough

Sometimes you have a clear idea about exactly which record you need. For example, when a user clicks a shortened link, you have the short code and need the destination URL.

A key-value database stores a value under a unique key. When you give it a code like “k7p”, a distributed store can use that key to work out which server holds the destination. Different servers can handle different groups of keys.

Now let’s say the user asks for every link pointing to a particular website. In this case, the domain name is buried inside the value. Without the presence of an index, you may have to check every destination. In contrast, a viral link can create a different problem. Evenly distributing a million keys does little to spread the traffic for one exceptionally popular key.

Let’s assume that the owner corrects a destination and clicks the link immediately. With the invoice, we asked which changes should be successful together. Now we’re asking how soon a reader can see a successful change. This is a question of read consistency.

In some database setups, the default read from a table may briefly return the old value. You can request a strongly consistent read to see the completed change. If you store the domain name separately and build a global secondary index on it, the index would only support eventual consistency. It can lag behind the table while new updates propagate to it over the network.

As an example, a video service knows what to fetch when someone presses Play. The value might be a large recording. Similarly, object storage services let us store a file’s contents and metadata under a key and move older recordings to cheaper storage.

These types of storage also provide strong read-after-write consistency. Once you have a successful upload, a subsequent read can access it. However, if your application crashes before saving the video’s catalogue entry in a separate database, viewers have no way to find it. A periodic check could identify unlisted recordings so you can finish publishing them or remove them.

## What If One Key Leads to Millions of Records

A chat application could store an entire conversation under a single channel ID. That would be quite convenient for a group with twenty messages. Now imagine the task of loading five years of history just to read the latest fifty messages. You need to find the conversation and then read a small, ordered slice of it.

Wide-column databases grew out of the need to distribute very large tables across machines. In this type of database, one row can have a handful of columns, and another can have thousands. Related columns belong to families, and unused columns take up no space in a row.

[https://media.bestblogs.dev/20261224230651_05646322-d154-435c-81da-4af07705f5d1_3614x1848.png](https://media.bestblogs.dev/20261224230651_05646322-d154-435c-81da-4af07705f5d1_3614x1848.png)

Some databases give specific controls. For example, you might get a partition key that determines which rows belong together and which machines store them. Clustering columns determine the order of rows inside that partition.

A busy channel can still overload the machines serving its newest partition, creating a hot partition. There’s another cost if you frequently need messages by author across all channels. You might have to maintain a second table organised by author and write each message twice.

But how many copies of data have to respond to serve a request?

For example, databases can store several copies of a partition (called replicas) on different machines. With three replicas, you can let a write succeed after one response. A read from another replica might then miss it.

Waiting for two replies on both reads and writes ensures that at least one machine that accepted the write participates in the read. This majority is called a quorum. If only one replica is reachable, these requests can no longer succeed, but the availability can go down.

[https://media.bestblogs.dev/20261224230651_5679f114-58f8-4667-a368-6f1e900b79f0_2742x1540.png](https://media.bestblogs.dev/20261224230651_5679f114-58f8-4667-a368-6f1e900b79f0_2742x1540.png)

## The Spike Inside an Average Case

The chat application used time to locate a few messages. However, a factory engineer looking at a temperature chart wants to understand what happened across the entire interval.

For example, let’s say a factory has 1K sensors, each reporting once per second. This gives us 86.4 million readings a day. A chart that covers the last month might have room for only a few hundred points.

How much of that history do we actually need to read?

A time series is a sequence of measurements taken over time. Each reading might contain a sensor ID, a timestamp and a temperature. Time-series databases handle a steady stream of writes and let you ask questions about intervals. For example, how the peak temperature of each motor changed from hour to hour.

A query about the previous day can skip chunks from last month. Also, you can calculate hourly summaries in advance and keep them after you discard the detailed readings. A retention policy can specify how long to keep each level of detail.

But are there some details we can also afford to lose?

Let’s say a sensor records 20°C for 59 seconds and 80°C for one second. The average for that minute is just 21°C.

[https://media.bestblogs.dev/20261224230651_a717f353-c027-4354-815b-c8915434c394_3778x1736.png](https://media.bestblogs.dev/20261224230651_a717f353-c027-4354-815b-c8915434c394_3778x1736.png)

If you keep only the average, you lose the very event the engineer was looking to investigate. Keeping the maximum as well would preserve evidence of the spike, though we’d still lose its exact timing.

There’s also a difference between when a reading was taken and when it arrived. A disconnected sensor might send its 10:03 reading at 10:12. The raw reading can be safely stored while the chart still shows an outdated maximum. You need to decide how far back to recalculate summaries when late readings arrive.

## Tracing a Faulty Item Using Database Queries

Let’s say the developer traces the overheating temperature to a faulty bearing. When the supplier recalls the bearing for quality control, you need to find every product that contains that bearing, even if it sits several layers deep inside a larger assembly.

Object databases preserve references.

In an object-oriented design application, a pump object might refer to a motor object, which refers to a bearing object. Several designs can share a reference to the same motor specification.

An object database saves these objects and their references so the program can reopen the design without translating it into tables. Here, object means an instance of a class in our code.

Graph databases can help discover paths.

[https://media.bestblogs.dev/20261224230651_7d89b73e-d1d2-4b4a-a8a6-6d0ac302d61a_3214x1868.png](https://media.bestblogs.dev/20261224230651_7d89b73e-d1d2-4b4a-a8a6-6d0ac302d61a_3214x1868.png)

The engineer can easily follow references from a pump to its bearing. The recall starts at the other end, and you don’t know how many levels of assemblies you might encounter.

A graph database represents parts and products as nodes and the connections between them as relationships. When you start with the bearing, you can follow the incoming “contains” relationships until you reach the finished products. The path also tells us why each product appears on the recall list.

Relational databases can follow these chains with recursive queries that repeatedly join parts to their parent assemblies. A graph becomes a better choice when exploring paths is routine.

Query design is the key to making things efficient. For example, if a product uses the bearing in twelve places, finding every path could give us twelve results where the recall team needed just one.

## Searching by Words and Meaning

So far you’ve had a useful starting point, such as a channel ID or a bearing number. A user searching a help centre might type “my headphones keep cutting out” when the article they need is titled “Troubleshooting intermittent Bluetooth audio”.

Search engines match words.

A full-text search engine processes articles into searchable terms and builds an inverted index. For each term, the index lists the articles containing it. This is the same idea as looking up playlists by song.

If you search for “Bluetooth audio”, the engine can look up both terms and rank the matching articles. A term that appears in only a few articles usually helps distinguish relevant results more than one that appears almost everywhere.

Vector databases match by similarity.

An embedding model converts a passage into a list of numbers called a vector. The model learns to place related passages near each other. A vector database indexes these representations so you can turn a question into a vector and look for nearby passages. You may now find the Bluetooth article despite the different wording. Each time you edit the article, you also need to update its vector.

A fully current vector index can still miss a close match if it uses approximate search to save time. You can measure that trade-off by comparing its top ten results with the ten closest results from an exact search. Eight matches give us 80% recall at 10 for that query. Checking more candidates can improve recall, though the search may take longer.

## When Is a Second Database Worth Running?

One product can support several database types. Using several storage technologies in one application is called polyglot persistence. However, each extra database system adds work, from monitoring and upgrades to failure recovery processes. This is why a few invoices with optional fields hardly justify maintaining a separate document database.

Imagine a job site where employers publish vacancies and applicants search for them. You start with both operations in a typical relational database. When searches become slow, you inspect the queries, improve the indexes and test again with realistic traffic.

Let’s say heavy search traffic slows down job submissions every morning, and our tests show that moving searches to a separate engine can solve the problem.

Which system should have the final say about whether a job is open?

You can keep the official vacancy status in the relational database. Search results may briefly show a closed job, but the application checks the status in the database as part of the transaction that accepts a submission.

Let’s say an employer closes a vacancy. The database saves the change, but the application crashes before updating the search engine. Unless you planned for that failure, the job could stay in search results indefinitely.

One solution to this is using the transactional outbox pattern.

[https://media.bestblogs.dev/20261224230651_e89a7cc5-1228-4b3e-8307-bfcb3adc7b80_3214x1868.png](https://media.bestblogs.dev/20261224230651_e89a7cc5-1228-4b3e-8307-bfcb3adc7b80_3214x1868.png)

In this pattern, you can save the change and a record of the update we need to send in the same transaction. A background worker delivers pending updates and retries failures. If you number each change to a vacancy, the worker can tell the search engine to accept only newer versions. This prevents a delayed update from reopening a closed job.

You still need to monitor how far search falls behind and practise rebuilding the index. If you switch off search for an hour in a test environment, can employers still close jobs? How long does search take to catch up?

Ultimately, a second database needs to solve a problem worth the cost of keeping two systems in sync.

---
原文链接：https://blog.bytebytego.com/p/the-different-database-shapes-and
